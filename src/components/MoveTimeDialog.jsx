import { useRef, useState } from 'react'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatDayTitle, parseISODate } from '../lib/dates.js'
import { FIELD } from './field.js'

const TIME_RE = /^\d{2}:\d{2}$/
// «Перенести на среду, 18 ноября» — день недели в винительном падеже.
const WEEKDAY_ACC = ['понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу', 'воскресенье']

function targetTitle(iso) {
  const d = parseISODate(iso)
  const dayMonth = formatDayTitle(d).split(', ')[1]
  return `${WEEKDAY_ACC[(d.getDay() + 6) % 7]}, ${dayMonth}`
}

// Окно времени после броска дела на день (PRD, раздел 3; DESIGN.md →
// dialog-scope): перенос сохраняется только выбором варианта.
// move — { occ, date }; onConfirm(time | null); onCancel — дело на месте.
export default function MoveTimeDialog({ move, onConfirm, onCancel }) {
  const [custom, setCustom] = useState(false)
  const [time, setTime] = useState('')
  const [error, setError] = useState(null)
  const timeRef = useRef(null)

  const prevTime = move?.occ.time || null
  const title = move ? targetTitle(move.date) : ''

  function chooseOther() {
    setTime(prevTime ?? '')
    setCustom(true)
  }

  function confirmCustom() {
    // Как в форме дела: неполное время — ошибка; пустое — без времени.
    if (timeRef.current?.validity.badInput || (time && !TIME_RE.test(time))) {
      setError('Введите время полностью или очистите поле')
      timeRef.current?.focus()
      return
    }
    onConfirm(time || null)
  }

  return (
    <AlertDialog open={Boolean(move)} onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Перенести на {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="move-task-title">{move?.occ.title}</AlertDialogDescription>
        </AlertDialogHeader>

        {custom && (
          <div className="field">
            <Label htmlFor="move-time" className="field-label">
              Время
            </Label>
            <Input
              ref={timeRef}
              id="move-time"
              type="time"
              className={FIELD}
              value={time}
              autoFocus
              onChange={(e) => {
                setTime(e.target.value)
                setError(null)
              }}
              onKeyDown={() => setError(null)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'move-time-error' : undefined}
            />
            {error && (
              <span className="field-error" id="move-time-error">
                {error}
              </span>
            )}
          </div>
        )}

        <div className="scope-actions">
          {custom ? (
            <Button type="button" size="pill" onClick={confirmCustom}>
              Готово
            </Button>
          ) : (
            <>
              <Button type="button" size="pill" onClick={() => onConfirm(prevTime)}>
                {prevTime ? `Оставить ${prevTime}` : 'Оставить без времени'}
              </Button>
              <Button type="button" variant="secondary" size="pill" onClick={chooseOther}>
                Другое время
              </Button>
              {prevTime && (
                <Button type="button" variant="secondary" size="pill" onClick={() => onConfirm(null)}>
                  Без времени
                </Button>
              )}
            </>
          )}
          <AlertDialogCancel variant="secondary" size="pill">
            Отмена
          </AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}
