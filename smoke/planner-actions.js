import { expect } from '@playwright/test'

export async function openTestPlanner(page) {
  const login = process.env.SMOKE_TEST_LOGIN
  const password = process.env.SMOKE_TEST_PASSWORD
  if (!login || !password) throw new Error('Для Playwright задайте SMOKE_TEST_LOGIN и SMOKE_TEST_PASSWORD.')

  // Аккаунты локальные: каждый чистый контекст сначала регистрирует свой профиль.
  await page.goto('./')
  await page.getByRole('button', { name: 'Создать аккаунт', exact: true }).click()
  await page.getByLabel('Имя', { exact: true }).fill('Проверка CI')
  await page.getByLabel('Логин', { exact: true }).fill(login)
  await page.getByLabel('Пароль', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Зарегистрироваться', exact: true }).click()
  await page.getByRole('button', { name: 'Выйти', exact: true }).click()

  await page.getByLabel('Логин', { exact: true }).fill(login)
  await page.getByLabel('Пароль', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page.getByText('Проверка CI', { exact: true })).toBeVisible()
}
