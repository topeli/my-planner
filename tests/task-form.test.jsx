// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import TaskScreen from '../src/screens/TaskScreen.jsx'
import { toISODate } from '../src/lib/dates.js'

afterEach(cleanup)

it('показывает ошибку и не сохраняет дело с названием из пробелов', () => {
  const onSave = vi.fn()
  render(
    <TaskScreen
      defaultDate={toISODate(new Date())}
      onSave={onSave}
      onCancel={vi.fn()}
    />,
  )

  const title = screen.getByRole('textbox', { name: 'Название' })
  fireEvent.change(title, { target: { value: '   ' } })
  expect(screen.queryByText('Введите название')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }))

  expect(screen.getByText('Введите название')).toBeTruthy()
  expect(title.getAttribute('aria-invalid')).toBe('true')
  expect(onSave).not.toHaveBeenCalled()
})
