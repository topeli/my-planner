import { expect, test } from '@playwright/test'
import { openTestPlanner } from './planner-actions.js'

test('дело и отметка выполнения сохраняются после обновления', async ({ page }) => {
  await test.step('Войти в тестовый профиль', () => openTestPlanner(page))

  const title = 'Проверка сохранения дела'
  const completed = page.getByRole('checkbox', { name: `Снять отметку: ${title}`, exact: true })

  await test.step('Создать дело и отметить выполненным', async () => {
    await page.getByRole('button', { name: 'Добавить дело' }).click()
    await page.getByLabel('Название', { exact: true }).fill(title)
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await page.getByRole('checkbox', { name: `Отметить выполненным: ${title}`, exact: true }).click()
    await expect(completed).toBeChecked()
  })

  await test.step('Обновить страницу и найти выполненное дело', async () => {
    await page.reload()
    await expect(completed).toBeChecked()
  })
})
