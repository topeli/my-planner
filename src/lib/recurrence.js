// Повторяющиеся дела: «правило + исключения» (PRD, раздел 6).
// Серия — одна запись: date — первый день, repeat — правило, until —
// внутренний конец серии, overrides — отличия отдельных дней по исходной дате.
import { addDays, parseISODate, toISODate } from './dates.js'

export const REPEAT_IDS = ['none', 'daily', 'weekly', 'weekdays', 'monthly']

const WEEKDAY_IN = [
  'в воскресенье',
  'в понедельник',
  'во вторник',
  'в среду',
  'в четверг',
  'в пятницу',
  'в субботу',
]

// Подписи вариантов «Повтора» для выбранной даты.
export function repeatOptions(iso) {
  const d = iso ? parseISODate(iso) : null
  return [
    { id: 'none', label: 'Не повторяется' },
    { id: 'daily', label: 'Каждый день' },
    { id: 'weekly', label: d ? `Каждую неделю ${WEEKDAY_IN[d.getDay()]}` : 'Каждую неделю' },
    { id: 'weekdays', label: 'По будням (Пн–Пт)' },
    { id: 'monthly', label: d ? `Каждый месяц ${d.getDate()}-го числа` : 'Каждый месяц' },
  ]
}

// Короткие подписи для метки повтора в строке дела (DESIGN.md → repeat-chip).
export const REPEAT_SHORT = {
  daily: 'каждый день',
  weekly: 'каждую неделю',
  weekdays: 'по будням',
  monthly: 'каждый месяц',
}

export function isRepeating(task) {
  return Boolean(task.repeat) && task.repeat !== 'none'
}

function lastDayOfMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

// Попадает ли правило серии на день iso (без учёта исключений).
export function occursOn(task, iso) {
  if (!isRepeating(task)) return iso === task.date
  if (iso < task.date) return false
  if (task.until && iso > task.until) return false
  const d = parseISODate(iso)
  const start = parseISODate(task.date)
  switch (task.repeat) {
    case 'daily':
      return true
    case 'weekly':
      return d.getDay() === start.getDay()
    case 'weekdays': {
      const wd = d.getDay()
      return wd >= 1 && wd <= 5
    }
    case 'monthly': {
      // 29–31 → последний день короткого месяца.
      const want = Math.min(start.getDate(), lastDayOfMonth(d.getFullYear(), d.getMonth()))
      return d.getDate() === want
    }
    default:
      return false
  }
}

// Ближайший день серии не раньше fromIso (по правилу и без удалённых), или null.
export function firstOccurrenceFrom(task, fromIso) {
  let iso = fromIso < task.date ? task.date : fromIso
  for (let i = 0; i < 400; i += 1) {
    if (task.until && iso > task.until) return null
    if (occursOn(task, iso)) return iso
    iso = toISODate(addDays(parseISODate(iso), 1))
  }
  return null
}

// Готовое «дело дня» для показа: поля серии + исключение этого дня.
function makeOccurrence(task, originalDate) {
  if (!isRepeating(task)) {
    return {
      key: `${task.id}:${task.date}`,
      seriesId: task.id,
      originalDate: task.date,
      isSeries: false,
      date: task.date,
      title: task.title,
      time: task.time,
      category: task.category,
      note: task.note,
      done: task.done,
      repeat: 'none',
      createdAt: task.createdAt,
    }
  }
  const ov = task.overrides?.[originalDate] ?? {}
  return {
    key: `${task.id}:${originalDate}`,
    seriesId: task.id,
    originalDate,
    isSeries: true,
    date: ov.date ?? originalDate,
    title: ov.title ?? task.title,
    time: ov.time !== undefined ? ov.time : task.time,
    category: ov.category ?? task.category,
    note: ov.note ?? '',
    done: Boolean(ov.done),
    repeat: task.repeat,
    createdAt: task.createdAt,
  }
}

// День серии по исходной дате (или null, если его нет / он удалён).
export function getOccurrence(task, originalDate) {
  if (!task) return null
  if (!isRepeating(task)) return makeOccurrence(task)
  if (!occursOn(task, originalDate)) return null
  if (task.overrides?.[originalDate]?.deleted) return null
  return makeOccurrence(task, originalDate)
}

// Все дела по дням для набора дат: { iso: [дела дня] }.
export function occurrencesForDates(tasks, isoDates) {
  const result = Object.fromEntries(isoDates.map((iso) => [iso, []]))
  const inRange = (iso) => Object.hasOwn(result, iso)

  for (const task of tasks) {
    if (!isRepeating(task)) {
      if (inRange(task.date)) result[task.date].push(makeOccurrence(task))
      continue
    }
    const overrides = task.overrides ?? {}
    // Дни серии в этих датах (кроме удалённых и перенесённых в другой день).
    for (const iso of isoDates) {
      if (!occursOn(task, iso)) continue
      const ov = overrides[iso]
      if (ov?.deleted) continue
      if (ov?.date && ov.date !== iso) continue
      result[iso].push(makeOccurrence(task, iso))
    }
    // Дни, перенесённые в эти даты из других дней.
    for (const [orig, ov] of Object.entries(overrides)) {
      if (!ov?.date || ov.date === orig || ov.deleted) continue
      if (!inRange(ov.date) || !occursOn(task, orig)) continue
      result[ov.date].push(makeOccurrence(task, orig))
    }
  }
  return result
}
