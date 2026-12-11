import { expect } from '@playwright/test'

export async function openDemoPlanner(page) {
  await page.goto('./')
  await page.getByLabel('Логин', { exact: true }).fill('demo')
  await page.getByLabel('Пароль', { exact: true }).fill('demo')
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Выйти', exact: true })).toBeVisible()
}
