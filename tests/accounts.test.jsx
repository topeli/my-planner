// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from '../src/App.jsx'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

function type(label, value) {
  fireEvent.change(screen.getByLabelText(label, { exact: true }), { target: { value } })
}

function click(name) {
  fireEvent.click(screen.getByRole('button', { name, exact: true }))
}

function signIn(login, password) {
  type('Логин', login)
  type('Пароль', password)
  click('Войти')
}

function registerTestProfile() {
  click('Создать аккаунт')
  type('Имя', 'Новый профиль')
  type('Логин', 'testplanner')
  type('Пароль', 'demo-test-only')
  click('Зарегистрироваться')
}

describe('Локальные аккаунты', () => {
  it('регистрирует профиль и восстанавливает его сессию при повторном открытии', () => {
    const app = render(<App />)

    registerTestProfile()
    expect(screen.getByText('Новый профиль')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Выйти' })).toBeTruthy()

    app.unmount()
    render(<App />)
    expect(screen.getByText('Новый профиль')).toBeTruthy()
  })

  it('показывает ошибку и остаётся на экране входа при неверном пароле', () => {
    render(<App />)
    signIn('demo', 'wrong-demo-password')

    expect(screen.getByText('Неверный логин или пароль')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Войти', exact: true })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Выйти', exact: true })).toBeNull()
  })

  it('после выхода скрывает дело от гостя и второго профиля, но сохраняет его у владельца', () => {
    render(<App />)
    signIn('demo', 'demo')

    const title = 'Дело первого профиля'
    click('+ Добавить дело')
    type('Название', title)
    click('Сохранить')
    expect(screen.getByText(title, { exact: true })).toBeTruthy()

    click('Выйти')
    expect(screen.queryByText(title, { exact: true })).toBeNull()
    registerTestProfile()
    expect(screen.getByText('Новый профиль')).toBeTruthy()
    expect(screen.queryByText(title, { exact: true })).toBeNull()

    click('Выйти')
    signIn('demo', 'demo')
    expect(screen.getByText(title, { exact: true })).toBeTruthy()
  })
})
