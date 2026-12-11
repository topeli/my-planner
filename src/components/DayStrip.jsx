import { useDroppable } from '@dnd-kit/core'
import { formatDayTitle, isPastDay, toISODate, WEEKDAY_SHORT } from '../lib/dates.js'
import { countUndone, heatLevel } from '../lib/tasks.js'

// Полоса из 7 дней (DESIGN.md → day-circle): день недели над кружком,
// заливка кружка = тепловая карта по невыполненным делам, бейдж с точным
// числом (нет при 0). Выбранный — розовое кольцо + жирное число,
// сегодня — подчёркнутое число. Нажатие только выбирает день.
// byDate — дела по дням (включая дни повторяющихся серий).
// Ячейка принимает перетаскиваемое дело (сегодня и будущие дни);
// прошедшие дни дело не принимают и не подсвечиваются.
export default function DayStrip({ days, byDate, selectedDate, todayISO, onSelect }) {
  return (
    <div className="day-strip" role="group" aria-label="Дни недели">
      {days.map((date, i) => {
        const iso = toISODate(date)
        return (
          <DayCell
            key={iso}
            date={date}
            iso={iso}
            weekday={WEEKDAY_SHORT[i]}
            undone={countUndone(byDate[iso] ?? [])}
            isSelected={iso === selectedDate}
            isToday={iso === todayISO}
            isPast={isPastDay(iso, todayISO)}
            onSelect={onSelect}
          />
        )
      })}
    </div>
  )
}

function DayCell({ date, iso, weekday, undone, isSelected, isToday, isPast, onSelect }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `day:${iso}`,
    data: { date: iso },
    disabled: isPast,
  })
  const className = [
    'day-cell',
    `heat-${heatLevel(undone)}`,
    isSelected && 'is-selected',
    isToday && 'is-today',
    isPast && 'is-past',
    isOver && 'is-drop-target',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={className}
      aria-pressed={isSelected}
      aria-label={`${formatDayTitle(date)}${isToday ? ', сегодня' : ''}, невыполненных дел: ${undone}`}
      onClick={() => onSelect(iso)}
    >
      <span className="day-cell-wd">{weekday}</span>
      <span className="day-circle">
        <span className="day-num">{date.getDate()}</span>
        {undone > 0 && (
          <span className="day-badge" aria-hidden="true">
            {undone}
          </span>
        )}
      </span>
    </button>
  )
}
