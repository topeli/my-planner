import { useEffect, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { CalendarPlus, ChevronLeft, ChevronRight, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DayStrip from '../components/DayStrip.jsx'
import ImportScheduleDialog from '../components/ImportScheduleDialog.jsx'
import MoveTimeDialog from '../components/MoveTimeDialog.jsx'
import { IcsError, MAX_ICS_BYTES, parseIcs } from '../lib/ics.js'
import TaskItem from '../components/TaskItem.jsx'
import { getCategory } from '../lib/categories.js'
import {
  addDays,
  formatDayTitle,
  formatWeekRange,
  getWeekDays,
  isPastDay,
  parseISODate,
  startOfWeek,
  toISODate,
  WEEKDAY_SHORT,
} from '../lib/dates.js'
import { occurrencesForDates } from '../lib/recurrence.js'
import { sortTasks } from '../lib/tasks.js'

// Перетаскивание (PRD, раздел 3): мышь — после сдвига на 6 px,
// касание — после удержания 300 мс (прокрутка пальцем не мешает).
const MOUSE = { activationConstraint: { distance: 6 } }
const TOUCH = { activationConstraint: { delay: 300, tolerance: 8 } }
// Удержание дела над ‹ / › листает неделю.
const FLIP_MS = 600
// Щелчок сразу после перетаскивания не открывает форму.
const CLICK_GUARD_MS = 400
// Компактная «приподнятая» таблетка (DESIGN.md → task-pill-lifted).
const LIFT_W = 200
const LIFT_H = 44
const LIFT_GAP = 24

// Попадание — по точке пальца/курсора и текущим размерам ячеек: полоса
// дней во время перетаскивания прилипает к верху экрана, поэтому размеры
// меряются заново, а не берутся из снимка на начало перетаскивания.
function pointerHit({ droppableContainers, pointerCoordinates }) {
  if (!pointerCoordinates) return []
  const { x, y } = pointerCoordinates
  for (const container of droppableContainers) {
    const node = container.node.current
    if (container.disabled || !node) continue
    const r = node.getBoundingClientRect()
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
      return [{ id: container.id, data: { droppableContainer: container, value: 0 } }]
    }
  }
  return []
}

// «Приподнятая» таблетка — над пальцем (палец её не закрывает),
// по центру и в пределах экрана.
function aboveFinger({ transform, activeNodeRect, activatorEvent }) {
  if (!activeNodeRect || !activatorEvent) return transform
  const p = activatorEvent.touches?.[0] ?? activatorEvent.changedTouches?.[0] ?? activatorEvent
  if (typeof p.clientX !== 'number') return transform
  const px = p.clientX + transform.x
  const py = p.clientY + transform.y
  const left = Math.min(Math.max(px - LIFT_W / 2, 8), window.innerWidth - LIFT_W - 8)
  const top = Math.max(py - LIFT_H - LIFT_GAP, 4)
  return { ...transform, x: left - activeNodeRect.left, y: top - activeNodeRect.top }
}

const dayLabel = (iso) => {
  const d = parseISODate(iso)
  return `${WEEKDAY_SHORT[(d.getDay() + 6) % 7]}, ${d.getDate()}`
}

export default function WeekScreen({
  user,
  onSignOut,
  tasks,
  storageWarning,
  selectedDate,
  onSelectDate,
  onToggle,
  onOpenTask,
  onAddTask,
  onMoveTask,
  onPreviewImport,
  onImportSchedule,
}) {
  const selected = parseISODate(selectedDate)
  const todayISO = toISODate(new Date())

  // Импорт расписания (.ics): файл читается здесь, в браузере.
  const fileRef = useRef(null)
  const [importState, setImportState] = useState(null) // см. ImportScheduleDialog

  function pickFile() {
    setImportState(null)
    fileRef.current?.click()
  }

  async function handleFile(e) {
    const file = e.target.files?.[0]
    // Сброс значения: тот же файл можно выбрать снова.
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > MAX_ICS_BYTES) throw new IcsError('Файл слишком большой: больше 2 МБ. Это не похоже на расписание.')
      const { events, skipped } = parseIcs(await file.arrayBuffer())
      setImportState({ status: 'ready', events, skipped, plan: onPreviewImport(events) })
    } catch (err) {
      setImportState({
        status: 'error',
        message: err instanceof IcsError ? err.message : 'Файл не удалось открыть. Попробуйте выбрать его ещё раз.',
      })
    }
  }

  // Перетаскивание: дело, неделя полосы (может листаться), цель под пальцем.
  const [dragOcc, setDragOcc] = useState(null)
  const [dragWeek, setDragWeek] = useState(null)
  const [overId, setOverId] = useState(null)
  const [move, setMove] = useState(null) // { occ, date } — окно времени
  const [dropped, setDropped] = useState(false) // брошено на подходящий день
  const lastDragEnd = useRef(0)

  const shownWeek = dragWeek ?? selected
  const days = getWeekDays(shownWeek)
  // Дела по дням полосы, включая дни повторяющихся серий.
  const byDate = occurrencesForDates(tasks, days.map(toISODate))
  const dayTasks = sortTasks(occurrencesForDates(tasks, [selectedDate])[selectedDate])
  const doneCount = dayTasks.filter((t) => t.done).length
  const isPast = isPastDay(selectedDate, todayISO)
  // ‹ во время перетаскивания не ведёт в полностью прошедшую неделю.
  const canFlipBack = toISODate(addDays(startOfWeek(shownWeek), -1)) >= todayISO

  const shiftWeek = (n) => onSelectDate(toISODate(addDays(selected, 7 * n)))

  const sensors = useSensors(useSensor(MouseSensor, MOUSE), useSensor(TouchSensor, TOUCH))

  // Удержание над ‹ / ›: неделя листается через FLIP_MS и далее каждые
  // FLIP_MS, пока дело над стрелкой.
  useEffect(() => {
    if (overId !== 'week-prev' && overId !== 'week-next') return undefined
    const dir = overId === 'week-next' ? 1 : -1
    const timer = setInterval(() => {
      setDragWeek((week) => {
        if (!week) return week
        if (dir < 0 && toISODate(addDays(startOfWeek(week), -1)) < todayISO) return week
        return addDays(week, 7 * dir)
      })
    }, FLIP_MS)
    return () => clearInterval(timer)
  }, [overId, todayISO])

  function endDrag() {
    lastDragEnd.current = Date.now()
    setDragOcc(null)
    setDragWeek(null)
    setOverId(null)
  }

  function handleDragStart({ active, activatorEvent }) {
    setDragOcc(active.data.current?.occ ?? null)
    setDragWeek(selected)
    setDropped(false)
    if (activatorEvent?.type?.startsWith('touch')) navigator.vibrate?.(10)
  }

  function handleDragEnd({ active, over }) {
    const occ = active.data.current?.occ
    const date = over?.data.current?.date
    // Мимо полосы, на тот же день или на прошедший — без изменений.
    const valid = Boolean(occ && date && date !== occ.date && !isPastDay(date, todayISO))
    setDropped(valid)
    endDrag()
    if (valid) setMove({ occ, date })
  }

  const openTask = (occ) => {
    if (Date.now() - lastDragEnd.current < CLICK_GUARD_MS) return
    onOpenTask(occ)
  }

  const overDate = overId?.startsWith('day:') ? overId.slice(4) : null
  const dragging = Boolean(dragOcc)

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerHit}
      autoScroll={false}
      onDragStart={handleDragStart}
      onDragOver={({ over }) => setOverId(over?.id ?? null)}
      onDragEnd={handleDragEnd}
      onDragCancel={endDrag}
    >
      <div className={`screen${dragging ? ' is-dragging' : ''}`}>
        {/* Строка пользователя (mock-авторизация): имя и «Выйти». */}
        <div className="user-bar">
          <span className="user-name" title={user.name}>
            {user.name}
          </span>
          <Button
            variant="ghost"
            size="pill"
            className="h-11 px-3 text-muted-foreground hover:bg-transparent hover:text-foreground"
            onClick={onSignOut}
          >
            <LogOut />
            Выйти
          </Button>
        </div>

        {storageWarning && (
          <p className="field-error" role="alert">
            Не удалось записать изменения в браузер. Они могут пропасть после обновления страницы.
          </p>
        )}

        {/* Шапка и полоса дней; во время перетаскивания прилипают к верху. */}
        <div className="week-nav">
          <header className="week-header">
            <WeekArrow
              id="week-prev"
              disabled={!dragging || !canFlipBack}
              onClick={() => shiftWeek(-1)}
              label="Предыдущая неделя"
            >
              <ChevronLeft />
            </WeekArrow>
            <h1 className="week-title">{formatWeekRange(shownWeek)}</h1>
            <WeekArrow
              id="week-next"
              disabled={!dragging}
              onClick={() => shiftWeek(1)}
              label="Следующая неделя"
            >
              <ChevronRight />
            </WeekArrow>
            <Button
              variant="secondary"
              size="pill"
              className="h-11 px-4"
              onClick={() => onSelectDate(todayISO)}
            >
              Сегодня
            </Button>
          </header>

          <DayStrip
            days={days}
            byDate={byDate}
            selectedDate={selectedDate}
            todayISO={todayISO}
            onSelect={onSelectDate}
          />
        </div>

        <section className="day" aria-live="polite">
          <h2 className="day-title">
            {formatDayTitle(selected)}
            <span className="day-progress">
              {' '}
              · {doneCount}/{dayTasks.length} выполнено
            </span>
          </h2>

          {dayTasks.length === 0 ? (
            <p className="empty">{isPast ? 'В этот день дел не было' : 'На этот день дел нет'}</p>
          ) : (
            <ul className="task-list">
              {dayTasks.map((task) => (
                <TaskItem key={task.key} task={task} onToggle={onToggle} onOpen={openTask} />
              ))}
            </ul>
          )}

          {/* Прошедшие дни — только просмотр и отметки (PRD, раздел 3). */}
          {!isPast && (
            <Button
              variant="secondary"
              size="pill"
              className="add-row h-[52px] w-full justify-start bg-card text-primary hover:bg-secondary hover:text-primary"
              onClick={() => onAddTask(selectedDate)}
            >
              + Добавить дело
            </Button>
          )}

          {/* Импорт расписания пар из файла .ics (PRD, раздел 3). */}
          {/* Неяркая текстовая кнопка, как «Выйти» (DESIGN.md → button-import). */}
          <Button
            variant="ghost"
            size="pill"
            className="import-row h-11 px-3 text-muted-foreground hover:bg-transparent hover:text-foreground"
            onClick={pickFile}
          >
            <CalendarPlus />
            Импорт расписания
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".ics,text/calendar"
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFile}
          />
        </section>
      </div>

      <DragOverlay
        modifiers={[aboveFinger]}
        style={{ width: LIFT_W, height: LIFT_H }}
        // Брошено на день — без анимации возврата; мимо — дело «возвращается».
        dropAnimation={dropped ? null : undefined}
      >
        {dragOcc && (
          <div className="task-lifted" style={{ '--cat': getCategory(dragOcc.category).color }}>
            {dragOcc.time && <span className="task-lifted-time">{dragOcc.time}</span>}
            <span className="task-lifted-title">{dragOcc.title}</span>
            {overDate && <span className="task-lifted-target">→ {dayLabel(overDate)}</span>}
          </div>
        )}
      </DragOverlay>

      <MoveTimeDialog
        key={move ? `${move.occ.key}>${move.date}` : 'none'}
        move={move}
        onConfirm={(time) => {
          onMoveTask(move.occ, move.date, time)
          setMove(null)
        }}
        onCancel={() => setMove(null)}
      />

      <ImportScheduleDialog
        state={importState}
        onImport={() => {
          onImportSchedule(importState.events)
          setImportState(null)
        }}
        onPickAgain={pickFile}
        onClose={() => setImportState(null)}
      />
    </DndContext>
  )
}

// Стрелка ‹ / ›: обычная кнопка; во время перетаскивания — цель, удержание
// над которой листает неделю (подсвечивается кольцом).
function WeekArrow({ id, disabled, onClick, label, children }) {
  const { setNodeRef, isOver } = useDroppable({ id, disabled })
  return (
    <Button
      ref={setNodeRef}
      variant="secondary"
      size="icon-pill"
      className={isOver ? 'week-arrow is-drop-target' : 'week-arrow'}
      onClick={onClick}
      aria-label={label}
    >
      {children}
    </Button>
  )
}
