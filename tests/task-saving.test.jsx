// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../src/App.jsx'
import { loadTasks, saveSession } from '../src/lib/storage.js'

beforeEach(() => {
  localStorage.clear()
  saveSession('demo')
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function rejectNextWrite() {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw new DOMException('Storage is full', 'QuotaExceededError')
  })
}

it('сохраняет введённые данные в форме, если запись не удалась, и позволяет повторить сохранение', () => {
  const app = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: '+ Добавить дело', exact: true }))

  const title = screen.getByLabelText('Название', { exact: true })
  const note = screen.getByLabelText('Заметка', { exact: true })
  const save = screen.getByRole('button', { name: 'Сохранить', exact: true })
  fireEvent.change(title, { target: { value: 'Семинар из черновика' } })
  fireEvent.change(note, { target: { value: 'Подготовить вопросы' } })

  rejectNextWrite()
  fireEvent.click(save)

  expect(screen.getByRole('alert').textContent).toMatch(/Не удалось сохранить дело/)
  expect(title.value).toBe('Семинар из черновика')
  expect(note.value).toBe('Подготовить вопросы')
  expect(loadTasks('demo').some(task => task.title === title.value)).toBe(false)

  fireEvent.click(save)
  expect(screen.getByText('Семинар из черновика', { exact: true })).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()

  app.unmount()
  render(<App />)
  expect(screen.getByText('Семинар из черновика', { exact: true })).toBeTruthy()
  expect(loadTasks('demo').filter(task => task.title === 'Семинар из черновика'))
    .toMatchObject([{ note: 'Подготовить вопросы' }])
})

it('показывает предупреждение, когда отметка выполнения осталась только в памяти', () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: '+ Добавить дело', exact: true }))
  fireEvent.change(screen.getByLabelText('Название', { exact: true }), { target: { value: 'Отметить семинар' } })
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить', exact: true }))

  rejectNextWrite()
  fireEvent.click(screen.getByRole('checkbox', { name: 'Отметить выполненным: Отметить семинар', exact: true }))

  expect(screen.getByRole('alert').textContent).toMatch(/могут пропасть после обновления/)
  expect(screen.getByRole('checkbox', { name: 'Снять отметку: Отметить семинар', exact: true }))
    .toBeTruthy()
  expect(loadTasks('demo').find(task => task.title === 'Отметить семинар').done).toBe(false)
})
