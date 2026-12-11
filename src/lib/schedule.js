// Импорт расписания пар: занятие из .ics (см. ics.js) → обычное дело
// категории «Учёба». Чистые функции; план — docs/ics-import-plan.md,
// модель — docs/data-model.md («Импорт расписания»).
import { makeId } from './tasks.js'

const TITLE_MAX = 120
const URL_RE = /^https?:\/\/\S+$/i

// Тип занятия из первой строки DESCRIPTION.
// kind: 'class' — обычное занятие (тип после предмета),
//       'control' / 'exam' — тип в начале названия.
export function lessonType(raw) {
  const t = raw.trim().replace(/\s+/g, ' ')
  const low = t.toLowerCase()
  if (!t) return { kind: 'class', label: '' }
  if (low.includes('рубежный контроль')) return { kind: 'control', label: 'Рубежный контроль' }
  if (low.startsWith('экзамен')) {
    const rest = t.slice('экзамен'.length).trim().toLowerCase()
    return { kind: 'exam', label: rest ? `Экзамен (${rest})` : 'Экзамен' }
  }
  if (low === 'лекция' || low === 'лекции') return { kind: 'class', label: 'лекция' }
  if (low.startsWith('проведение семинаров') || low.startsWith('семинар')) return { kind: 'class', label: 'семинар' }
  return { kind: 'class', label: low }
}

// Предмет без суффикса « (рус)».
export const subjectOf = (summary) => summary.replace(/\s*\(рус\)\s*$/i, '').trim()

// Занятие → значения дела + сведения для предпросмотра.
export function lessonToTask(event) {
  const lines = event.description
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
  const type = lessonType(lines[0] && !URL_RE.test(lines[0]) ? lines[0] : '')
  const teacher = lines[1] && !URL_RE.test(lines[1]) ? lines[1] : ''
  const subject = subjectOf(event.summary)

  let title = subject
  if (type.label) title = type.kind === 'class' ? `${subject} · ${type.label}` : `${type.label} · ${subject}`
  title = title.slice(0, TITLE_MAX)

  const note = []
  const { start, end } = event
  if (start.time && end?.time && end.date === start.date) note.push(`${start.time}–${end.time}`)
  const location = event.location.replace(/\s*\n\s*/g, ', ')
  const seen = new Set()
  if (location) {
    if (URL_RE.test(location)) {
      note.push(`Ссылка: ${location}`)
      seen.add(location)
    } else note.push(`Аудитория: ${location}`)
  }
  if (teacher) note.push(`Преподаватель: ${teacher}`)
  for (const link of [...lines.filter((l) => URL_RE.test(l)), event.url].filter(Boolean)) {
    if (seen.has(link)) continue
    seen.add(link)
    note.push(`Ссылка: ${link}`)
  }

  return {
    uid: event.uid,
    subject,
    kind: type.kind,
    values: { title, date: start.date, time: start.time, note: note.join('\n') },
  }
}

const FIELDS = ['title', 'date', 'time', 'note']
const sameFields = (a, b) => FIELDS.every((k) => (a[k] ?? null) === (b[k] ?? null))

// Дело изменено пользователем после импорта (или отмечено выполненным).
function touchedByUser(task) {
  const snap = task.source.snapshot
  return task.done || task.repeat !== 'none' || task.category !== 'study' || !sameFields(task, snap)
}

// План импорта: что добавить, что обновить, что посчитать в предпросмотре.
// deletedUids — UID удалённых пользователем импортированных занятий.
export function planImport(events, tasks, deletedUids, todayISO) {
  const deleted = new Set(deletedUids)
  const byUid = new Map()
  for (const t of tasks) if (t.source?.kind === 'ics' && !byUid.has(t.source.uid)) byUid.set(t.source.uid, t)

  const counts = { add: 0, update: 0, same: 0, userChanged: 0, deleted: 0, past: 0 }
  const items = []
  const subjects = new Map()
  const kinds = { control: 0, exam: 0 }
  let from = null
  let to = null

  for (const ev of events) {
    const lesson = lessonToTask(ev)
    const { date } = lesson.values
    if (date < todayISO) {
      counts.past++
      continue
    }
    if (!from || date < from) from = date
    if (!to || date > to) to = date
    subjects.set(lesson.subject, (subjects.get(lesson.subject) ?? 0) + 1)
    if (lesson.kind in kinds) kinds[lesson.kind]++

    const existing = byUid.get(lesson.uid)
    if (!existing) {
      if (deleted.has(lesson.uid)) counts.deleted++
      else {
        counts.add++
        items.push({ action: 'add', ...lesson })
      }
    } else if (sameFields(existing.source.snapshot, lesson.values)) {
      counts.same++
    } else if (touchedByUser(existing)) {
      counts.userChanged++
    } else {
      counts.update++
      items.push({ action: 'update', taskId: existing.id, ...lesson })
    }
  }

  return {
    total: events.length - counts.past,
    from,
    to,
    counts,
    items,
    subjects: [...subjects].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name, 'ru')),
    kinds,
  }
}

// Применение плана: новые дела и обновление нетронутых. Снимок — то, каким
// дело стало после импорта.
export function applyImport(tasks, plan) {
  const now = new Date().toISOString()
  const updates = new Map(plan.items.filter((i) => i.action === 'update').map((i) => [i.taskId, i]))
  const next = tasks.map((t) => {
    const item = updates.get(t.id)
    if (!item) return t
    return { ...t, ...item.values, source: { kind: 'ics', uid: item.uid, snapshot: { ...item.values } } }
  })
  for (const item of plan.items) {
    if (item.action !== 'add') continue
    next.push({
      id: makeId(),
      ...item.values,
      category: 'study',
      done: false,
      createdAt: now,
      repeat: 'none',
      until: null,
      overrides: {},
      source: { kind: 'ics', uid: item.uid, snapshot: { ...item.values } },
    })
  }
  return next
}

// UID импортированных дел, которых нет в новом списке (удалены пользователем).
export function removedIcsUids(before, after) {
  const ids = new Set(after.map((t) => t.id))
  return before.filter((t) => t.source?.kind === 'ics' && !ids.has(t.id)).map((t) => t.source.uid)
}
