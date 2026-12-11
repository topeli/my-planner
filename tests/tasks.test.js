import { describe, expect, it } from 'vitest'
import { occurrencesForDates } from '../src/lib/recurrence.js'
import { addTaskTo, toggleIn } from '../src/lib/series.js'
import { countUndone } from '../src/lib/tasks.js'

const date = '2026-12-11'
const nextDate = '2026-12-12'
const taskValues = {
  title: 'Семинар',
  date,
  time: '14:00',
  category: 'study',
  repeat: 'none',
  note: 'Подготовить вопросы',
}

describe('Дела на неделе', () => {
  it('показывает новое дело со всеми полями в выбранном дне', () => {
    const tasks = addTaskTo([], taskValues)
    const days = occurrencesForDates(tasks, [date, nextDate])

    expect(days[date]).toHaveLength(1)
    expect(days[date][0]).toMatchObject({ ...taskValues, done: false })
    expect(days[nextDate]).toEqual([])
  })

  it('отметка о выполнении уменьшает счётчик невыполненных дел', () => {
    const tasks = addTaskTo([], taskValues)
    const before = occurrencesForDates(tasks, [date])[date]
    const after = occurrencesForDates(toggleIn(tasks, before[0]), [date])[date]

    expect(countUndone(before)).toBe(1)
    expect(countUndone(after)).toBe(0)
    expect(after).toHaveLength(1)
    expect(after[0]).toMatchObject({ title: taskValues.title, done: true })
  })
})
