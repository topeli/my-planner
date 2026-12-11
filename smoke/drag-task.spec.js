import { expect, test } from '@playwright/test'
import { openTestPlanner } from './planner-actions.js'

test.use({ timezoneId: 'UTC' })

test('перетаскивание переносит дело из одного дня в другой и сохраняет перенос', async ({ page }) => {
  // Понедельник и вторник доступны для переноса при любом дне запуска CI.
  await page.clock.setFixedTime(new Date('2026-11-16T12:00:00Z'))
  await openTestPlanner(page)

  const title = 'Дело для переноса'
  await page.getByRole('button', { name: 'Добавить дело' }).click()
  await page.getByLabel('Название', { exact: true }).fill(title)
  await page.getByLabel('Время', { exact: true }).fill('09:15')
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click()

  const task = page.getByRole('button', { name: /09:15 Дело для переноса/ })
  const day = page.getByRole('button', { name: /^Вторник, 17 ноября/ })

  await test.step('Перетащить дело мышью на вторник', async () => {
    await task.scrollIntoViewIfNeeded()
    const source = await task.boundingBox()
    expect(source).not.toBeNull()
    const x = source.x + source.width / 2
    const y = source.y + source.height / 2

    await page.mouse.move(x, y)
    await page.mouse.down()
    // Движение более 6 пикселей активирует MouseSensor.
    await page.mouse.move(x + 12, y, { steps: 3 })

    const target = await day.boundingBox()
    expect(target).not.toBeNull()
    await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 12 })
    await expect(day).toHaveClass(/is-drop-target/)
    await page.mouse.up()

    const dialog = page.getByRole('alertdialog', { name: /^Перенести на вторник, 17 ноября/ })
    await expect(dialog.getByText(title, { exact: true })).toBeVisible()
    await dialog.getByRole('button', { name: 'Оставить 09:15', exact: true }).click()
  })

  await expect(task).toHaveCount(0)
  await day.click()
  await expect(task).toBeVisible()

  await page.reload()
  await expect(task).toHaveCount(0)
  await day.click()
  await expect(task).toBeVisible()
})
