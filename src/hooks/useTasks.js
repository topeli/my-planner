import { useCallback, useEffect, useState } from 'react'
import { isSeeded, loadIcsDeleted, loadTasks, markSeeded, saveIcsDeleted, saveTasks } from '../lib/storage.js'
import { createDemoTasks } from '../lib/seed.js'
import { migrateTasks } from '../lib/tasks.js'
import { addTaskTo, deleteIn, moveIn, saveIn, toggleIn } from '../lib/series.js'
import { applyImport, planImport, removedIcsUids } from '../lib/schedule.js'
import { toISODate } from '../lib/dates.js'

// Дела пользователя: миграция при каждой загрузке; демо-дела — один раз,
// если у пользователя ещё нет ни одного дела.
function initTasks(userId) {
  let tasks = migrateTasks(loadTasks(userId))
  if (!isSeeded(userId)) {
    if (tasks.length === 0) tasks = migrateTasks(createDemoTasks(new Date()))
    saveTasks(userId, tasks)
    markSeeded(userId)
  }
  return tasks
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

  useEffect(() => {
    saveTasks(userId, tasks)
  }, [userId, tasks])

  useEffect(() => {
    saveIcsDeleted(userId, icsDeleted)
  }, [userId, icsDeleted])

  const addTask = useCallback((values) => {
    setTasks((prev) => addTaskTo(prev, values))
  }, [])

  const saveOccurrence = useCallback((occ, values, scope) => {
    setTasks((prev) => saveIn(prev, occ, values, scope, today()))
  }, [])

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
    addTask,
    saveOccurrence,
    deleteOccurrence,
    toggleOccurrence,
    moveOccurrence,
    previewImport,
    importSchedule,
  }
}
