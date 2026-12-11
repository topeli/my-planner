import { useCallback, useEffect, useRef, useState } from 'react'
import { isSeeded, loadIcsDeleted, loadTasks, markSeeded, saveIcsDeleted, saveTasks } from '../lib/storage.js'
import { createDemoTasks } from '../lib/seed.js'
import { migrateTasks } from '../lib/tasks.js'
import { addTaskTo, deleteIn, moveIn, saveIn, toggleIn } from '../lib/series.js'
import { applyImport, planImport, removedIcsUids } from '../lib/schedule.js'
import { toISODate } from '../lib/dates.js'

// Дела пользователя: миграция при каждой загрузке; демо-дела — один раз,
// если у пользователя ещё нет ни одного дела.
function initTasks(userId) {
  const tasks = migrateTasks(loadTasks(userId))
  return !isSeeded(userId) && tasks.length === 0
    ? migrateTasks(createDemoTasks(new Date()))
    : tasks
}

const today = () => toISODate(new Date())

// Состояние дел + действия. Дела показываются как «дела дня» (occ) —
// см. src/lib/recurrence.js; действия учитывают повторяющиеся серии.
// userId не меняется за время жизни хука: при смене пользователя компонент
// пересоздаётся (key={user.id} в App.jsx).
export function useTasks(userId) {
  const [tasks, setTasks] = useState(() => initTasks(userId))
  // UID удалённых импортированных занятий (не возвращаются при импорте).
  const [icsDeleted, setIcsDeleted] = useState(() => loadIcsDeleted(userId))
  const [tasksWriteFailed, setTasksWriteFailed] = useState(false)
  const [icsWriteFailed, setIcsWriteFailed] = useState(false)
  // Массив, уже записанный синхронно из формы, эффект не записывает повторно.
  const persisted = useRef({ tasks: null, icsDeleted: null })

  const persistTasks = useCallback((next) => {
    if (!saveTasks(userId, next)) return false
    persisted.current.tasks = next
    if (!isSeeded(userId)) markSeeded(userId)
    return true
  }, [userId])

  useEffect(() => {
    if (persisted.current.tasks !== tasks) setTasksWriteFailed(!persistTasks(tasks))
  }, [persistTasks, tasks])

  useEffect(() => {
    if (persisted.current.icsDeleted === icsDeleted) return
    const saved = saveIcsDeleted(userId, icsDeleted)
    if (saved) persisted.current.icsDeleted = icsDeleted
    setIcsWriteFailed(!saved)
  }, [userId, icsDeleted, tasks])

  const commitForm = useCallback((next) => {
    if (!persistTasks(next)) return false
    setTasks(next)
    setTasksWriteFailed(false)
    return true
  }, [persistTasks])

  const addTask = useCallback((values) => commitForm(addTaskTo(tasks, values)), [commitForm, tasks])

  const saveOccurrence = useCallback(
    (occ, values, scope) => commitForm(saveIn(tasks, occ, values, scope, today())),
    [commitForm, tasks],
  )

  // Удаление по нажатию: считаем от текущего списка, чтобы запомнить UID
  // удалённого импортированного занятия без побочных эффектов в setTasks.
  const deleteOccurrence = useCallback(
    (occ, scope) => {
      const next = deleteIn(tasks, occ, scope, today())
      const removed = removedIcsUids(tasks, next)
      setTasks(next)
      if (removed.length) setIcsDeleted((prev) => [...new Set([...prev, ...removed])])
    },
    [tasks],
  )

  const toggleOccurrence = useCallback((occ) => {
    setTasks((prev) => toggleIn(prev, occ))
  }, [])

  // Перенос перетаскиванием: день и время (день серии — «Только это»).
  const moveOccurrence = useCallback((occ, date, time) => {
    setTasks((prev) => moveIn(prev, occ, date, time, today()))
  }, [])

  // Предпросмотр импорта расписания по разобранным занятиям.
  const previewImport = useCallback((events) => planImport(events, tasks, icsDeleted, today()), [tasks, icsDeleted])

  // Импорт: план пересчитывается от актуального списка дел.
  const importSchedule = useCallback(
    (events) => {
      setTasks((prev) => applyImport(prev, planImport(events, prev, icsDeleted, today())))
    },
    [icsDeleted],
  )

  return {
    tasks,
    storageWarning: tasksWriteFailed || icsWriteFailed,
    addTask,
    saveOccurrence,
    deleteOccurrence,
    toggleOccurrence,
    moveOccurrence,
    previewImport,
    importSchedule,
  }
}
