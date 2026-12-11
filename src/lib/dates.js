// Утилиты дат без внешних библиотек. Неделя начинается с понедельника.
// Даты дел хранятся строкой "YYYY-MM-DD" в локальном времени.

export const WEEKDAY_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const dayMonthFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' })
const weekdayFmt = new Intl.DateTimeFormat('ru-RU', { weekday: 'long' })

export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// День раньше сегодняшнего. Даты "YYYY-MM-DD" сравниваются как строки.
export function isPastDay(iso, todayISO) {
  return iso < todayISO
}

export function addDays(date, n) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n)
}

export function startOfWeek(date) {
  const offset = (date.getDay() + 6) % 7 // Пн = 0 … Вс = 6
  return addDays(date, -offset)
}

export function getWeekDays(date) {
  const start = startOfWeek(date)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

// «10–16 ноября», «27 октября – 2 ноября», год — только если не текущий.
export function formatWeekRange(date) {
  const days = getWeekDays(date)
  const first = days[0]
  const last = days[6]
  let text =
    first.getMonth() === last.getMonth()
      ? `${first.getDate()}–${dayMonthFmt.format(last)}`
      : `${dayMonthFmt.format(first)} – ${dayMonthFmt.format(last)}`
  const thisYear = new Date().getFullYear()
  if (first.getFullYear() !== thisYear || last.getFullYear() !== thisYear) {
    text += ` ${last.getFullYear()}`
  }
  return text
}

// «Среда, 12 ноября»
export function formatDayTitle(date) {
  const weekday = weekdayFmt.format(date)
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${dayMonthFmt.format(date)}`
}
