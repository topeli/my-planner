import { expect, test } from '@playwright/test'

test('дело и отметка выполнения сохраняются после обновления', async ({ page }) => {
  await test.step('Войти в демопрофиль', async () => {
    await page.goto('./')
    await page.getByLabel('Логин', { exact: true }).fill('demo')
    await page.getByLabel('Пароль', { exact: true }).fill('demo')
    await page.getByRole('button', { name: 'Войти', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Выйти', exact: true })).toBeVisible()
  })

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
