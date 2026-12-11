// Действия над делами с учётом повторяющихся серий (PRD, разделы 3 и 6).
// Чистые функции: принимают список дел и возвращают новый.
// occ — «дело дня» из recurrence.js (seriesId + originalDate).
import { addDays, parseISODate, toISODate } from './dates.js'
import { firstOccurrenceFrom, isRepeating } from './recurrence.js'
import { makeId } from './tasks.js'

const dayBefore = (iso) => toISODate(addDays(parseISODate(iso), -1))

// Убрать пустые значения из исключения дня.
function clean(ov) {
  const out = {}
  for (const [k, v] of Object.entries(ov)) {
    if (v === undefined || v === '' || v === false) continue
    out[k] = v
  }
  return out
}

function setOverride(task, originalDate, patch) {
  const next = clean({ ...(task.overrides?.[originalDate] ?? {}), ...patch })
  const overrides = { ...(task.overrides ?? {}) }
  if (Object.keys(next).length) overrides[originalDate] = next
  else delete overrides[originalDate]
  return { ...task, overrides }
}

// Серия, обрезанная накануне дня from (исключения с from и позже убираются).
function cutBefore(task, from) {
  const overrides = Object.fromEntries(
    Object.entries(task.overrides ?? {}).filter(([k]) => k < from),
  )
  return { ...task, until: dayBefore(from), overrides }
}

// С какого дня действует «Это и все следующие» / «Сегодня и далее».
export function followingFrom(task, occ, todayISO) {
  if (occ.date >= todayISO) return occ.originalDate
  return firstOccurrenceFrom(task, todayISO)
}

// Новое дело или новая серия.
export function addTaskTo(tasks, values) {
  const base = {
    id: makeId(),
    title: values.title,
    date: values.date,
    time: values.time,
    category: values.category,
    createdAt: new Date().toISOString(),
    repeat: values.repeat ?? 'none',
    until: null,
    overrides: {},
    note: '',
    done: false,
  }
  if (base.repeat === 'none') return [...tasks, { ...base, note: values.note }]
  // «По будням» с датой в выходной начинается с ближайшего будня.
  const start = firstOccurrenceFrom(base, base.date) ?? base.date
  const series = { ...base, date: start }
  return [...tasks, values.note ? setOverride(series, start, { note: values.note }) : series]
}

// Отметка «выполнено» — отдельно на каждый день серии.
export function toggleIn(tasks, occ) {
  return tasks.map((t) => {
    if (t.id !== occ.seriesId) return t
    if (!isRepeating(t)) return { ...t, done: !t.done }
    return setOverride(t, occ.originalDate, { done: !occ.done })
  })
}

// Изменён ли только заметка (остальные поля как у дела дня).
export function isNoteOnlyChange(occ, values) {
  return (
    values.title === occ.title &&
    values.date === occ.date &&
    (values.time || null) === (occ.time || null) &&
    values.category === occ.category &&
    values.repeat === occ.repeat &&
    values.note !== occ.note
  )
}

// Сохранение дела дня. scope: 'this' | 'following' | null (для обычных дел
// и изменения только заметки).
export function saveIn(tasks, occ, values, scope, todayISO) {
  const task = tasks.find((t) => t.id === occ.seriesId)
  if (!task) return tasks
  const replace = (next) => tasks.map((t) => (t.id === task.id ? next : t))

  // Обычное дело.
  if (!isRepeating(task)) {
    const fields = { title: values.title, date: values.date, time: values.time, category: values.category }
    if (values.repeat === 'none') return replace({ ...task, ...fields, note: values.note })
    // Обычное → серия: отметка и заметка остаются у первого дня.
    const series = { ...task, ...fields, repeat: values.repeat, until: null, overrides: {}, note: '', done: false }
    const start = firstOccurrenceFrom(series, series.date) ?? series.date
    return replace(setOverride({ ...series, date: start }, start, { done: task.done, note: values.note }))
  }

  // Только заметка — для этого дня, без выбора.
  if (!scope || isNoteOnlyChange(occ, values)) {
    return replace(setOverride(task, occ.originalDate, { note: values.note }))
  }

  if (scope === 'this') {
    return replace(
      setOverride(task, occ.originalDate, {
        title: values.title,
        time: values.time,
        category: values.category,
        note: values.note,
        date: values.date !== occ.originalDate ? values.date : undefined,
      }),
    )
  }

  // 'following': с этого дня (или с ближайшего дня серии не раньше сегодня).
  const from = followingFrom(task, occ, todayISO)
  const isPast = occ.date < todayISO
  let old = task
  // Заметка прошедшего дня остаётся у него.
  if (isPast && values.note !== occ.note) old = setOverride(old, occ.originalDate, { note: values.note })
  if (!from) return replace(old)

  // Переносимые в новую серию отметки и заметки будущих дней; выполненные
  // дни сохраняют прежние название, время и категорию.
  const carried = {}
  for (const [k, ov] of Object.entries(old.overrides ?? {})) {
    if (k < from || ov.deleted) continue
    carried[k] = clean({
      done: ov.done,
      note: ov.note,
      ...(ov.done
        ? {
            title: ov.title ?? old.title,
            time: 'time' in ov ? ov.time : old.time,
            category: ov.category ?? old.category,
          }
        : {}),
    })
  }
  const dateChanged = values.date !== occ.date
  const newStart = dateChanged ? values.date : isPast ? from : occ.date
  const currentDone = isPast ? false : occ.done
  if (!isPast) {
    delete carried[occ.originalDate]
  }

  const rest = old.date >= from ? null : cutBefore(old, from)
  const withoutOld = tasks.filter((t) => t.id !== task.id)
  const keepOld = rest ? [rest] : []

  if (values.repeat === 'none') {
    // Этот день становится обычным делом, серия заканчивается накануне.
    const single = {
      id: rest ? makeId() : task.id,
      title: values.title,
      date: newStart,
      time: values.time,
      category: values.category,
      note: isPast ? '' : values.note,
      done: currentDone,
      createdAt: task.createdAt,
      repeat: 'none',
      until: null,
      overrides: {},
    }
    return [...withoutOld, ...keepOld, single]
  }

  let series = {
    ...old,
    id: rest ? makeId() : task.id,
    title: values.title,
    time: values.time,
    category: values.category,
    repeat: values.repeat,
    date: newStart,
    until: task.until,
    overrides: Object.fromEntries(Object.entries(carried).filter(([, ov]) => Object.keys(ov).length)),
  }
  if (rest) delete series.source
  const start = firstOccurrenceFrom(series, newStart) ?? newStart
  series = { ...series, date: start }
  if (!isPast) series = setOverride(series, start, { done: currentDone, note: values.note })
  return [...withoutOld, ...keepOld, series]
}

// Перенос дела дня перетаскиванием на день date со временем time (null —
// без времени). День серии переносится как «Только это».
export function moveIn(tasks, occ, date, time, todayISO) {
  const values = {
    title: occ.title,
    date,
    time: time || null,
    category: occ.category,
    repeat: occ.repeat,
    note: occ.note,
  }
  return saveIn(tasks, occ, values, occ.isSeries ? 'this' : null, todayISO)
}

// Удаление дела дня. scope: 'this' | 'following' | null (обычное дело).
export function deleteIn(tasks, occ, scope, todayISO) {
  const task = tasks.find((t) => t.id === occ.seriesId)
  if (!task) return tasks
  if (!isRepeating(task) || !scope) return tasks.filter((t) => t.id !== task.id)
  if (scope === 'this') {
    return tasks.map((t) => (t.id === task.id ? setOverride(t, occ.originalDate, { deleted: true }) : t))
  }
  const from = followingFrom(task, occ, todayISO)
  if (!from) return tasks
  if (task.date >= from) return tasks.filter((t) => t.id !== task.id)
  return tasks.map((t) => (t.id === task.id ? cutBefore(t, from) : t))
}
