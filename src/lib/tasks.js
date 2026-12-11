// Чистые функции над списком дел.
import { normalizeCategory } from './categories.js'
import { REPEAT_IDS } from './recurrence.js'

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

function normalizeOverrides(value) {
  if (!isPlainObject(value)) return {}
  return Object.fromEntries(Object.entries(value).filter(([, ov]) => isPlainObject(ov)))
}

// Источник импортированного дела: { kind: 'ics', uid, snapshot }.
function isValidSource(s) {
  return isPlainObject(s) && s.kind === 'ics' && typeof s.uid === 'string' && s.uid !== '' && isPlainObject(s.snapshot)
}

// Миграция сохранённых дел (PRD, раздел 6). Остальные поля не трогаются,
// дела не удаляются (кроме записей, которые вообще не являются делом).
// - категории: homework → study, other → personal, неизвестная → personal;
// - повторы: нет / неизвестный repeat → "none", until не строка → null,
//   overrides не объект → {}, испорченные записи внутри отбрасываются;
// - source (импорт расписания): битое поле отбрасывается, дело остаётся.
export function migrateTasks(list) {
  return list
    .filter((t) => isPlainObject(t))
    .map((t) => {
      const next = {
        ...t,
        category: normalizeCategory(t.category),
        repeat: REPEAT_IDS.includes(t.repeat) ? t.repeat : 'none',
        until: typeof t.until === 'string' ? t.until : null,
        overrides: normalizeOverrides(t.overrides),
      }
      if ('source' in next && !isValidSource(next.source)) delete next.source
      return next
    })
}

export function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

// По времени; дела без времени — в конце; при равенстве — по порядку создания.
export function sortTasks(list) {
  return [...list].sort((a, b) => {
    if (a.time && b.time && a.time !== b.time) return a.time.localeCompare(b.time)
    if (a.time && !b.time) return -1
    if (!a.time && b.time) return 1
    return (a.createdAt ?? '').localeCompare(b.createdAt ?? '')
  })
}

// Загруженность дня = число невыполненных дел дня (PRD, раздел 3).
// dayItems — дела этого дня (в том числе дни повторяющихся серий).
export function countUndone(dayItems) {
  return dayItems.filter((t) => !t.done).length
}

// 0 → без заливки; 1–2 → светлая; 3–4 → средняя; 5+ → насыщенная.
export function heatLevel(count) {
  if (count <= 0) return 0
  if (count <= 2) return 1
  if (count <= 4) return 2
  return 3
}
