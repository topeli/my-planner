import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { parseISODate } from '../lib/dates.js'

const dayMonth = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' })

// 1 занятие, 2 занятия, 5 занятий.
function plural(n, one, few, many) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}
const lessons = (n) => `${n} ${plural(n, 'занятие', 'занятия', 'занятий')}`

function period(from, to) {
  const a = dayMonth.format(parseISODate(from))
  return from === to ? a : `${a} – ${dayMonth.format(parseISODate(to))}`
}

// Окно импорта расписания (PRD, раздел 3; DESIGN.md → «Импорт расписания»).
// state: null | { status: 'error', message } | { status: 'ready', plan, skipped }.
export default function ImportScheduleDialog({ state, onImport, onPickAgain, onClose }) {
  return (
    <AlertDialog open={Boolean(state)} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        {state?.status === 'error' && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>Не удалось прочитать файл</AlertDialogTitle>
              <AlertDialogDescription>{state.message}</AlertDialogDescription>
            </AlertDialogHeader>
            <div className="scope-actions">
              <Button type="button" size="pill" onClick={onPickAgain}>
                Выбрать другой файл
              </Button>
              <AlertDialogCancel variant="secondary" size="pill">
                Закрыть
              </AlertDialogCancel>
            </div>
          </>
        )}
        {state?.status === 'ready' && <Preview plan={state.plan} skipped={state.skipped} onImport={onImport} />}
      </AlertDialogContent>
    </AlertDialog>
  )
}

function Preview({ plan, skipped, onImport }) {
  const { counts, kinds } = plan
  const toImport = counts.add + counts.update
  const stats = [
    ['Новых', counts.add],
    ['Обновятся', counts.update],
    ['Уже есть', counts.same],
    ['Изменены вами — не обновляются', counts.userChanged],
    ['Удалены вами — не возвращаются', counts.deleted],
    ['Пропущено прошедших', counts.past],
    ['Пропущено отменённых', skipped.cancelled],
    ['Пропущено повторяющихся (не поддерживаются)', skipped.recurring],
    ['Пропущено с ошибками', skipped.invalid],
  ].filter(([, n]) => n > 0)
  const special = [
    kinds.control > 0 && `рубежный контроль — ${kinds.control}`,
    kinds.exam > 0 && `экзамен — ${kinds.exam}`,
  ].filter(Boolean)

  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>Импорт расписания</AlertDialogTitle>
        <AlertDialogDescription>
          {plan.total > 0
            ? `${lessons(plan.total)} · ${period(plan.from, plan.to)}`
            : 'В файле нет занятий с сегодняшнего дня и дальше.'}
        </AlertDialogDescription>
      </AlertDialogHeader>

      <div className="import-body">
        {stats.length > 0 && (
          <ul className="import-stats">
            {stats.map(([label, n]) => (
              <li key={label}>
                <span>{label}</span>
                <span className="import-num">{n}</span>
              </li>
            ))}
          </ul>
        )}

        {plan.subjects.length > 0 && (
          <div>
            <p className="field-label">Предметы</p>
            <ul className="import-subjects">
              {plan.subjects.map((s) => (
                <li key={s.name}>
                  <span>{s.name}</span>
                  <span className="import-num">{s.count}</span>
                </li>
              ))}
            </ul>
            {special.length > 0 && <p className="import-note">В том числе: {special.join(', ')}</p>}
          </div>
        )}

        {toImport === 0 && plan.total > 0 && <p className="import-note">Всё уже импортировано.</p>}
      </div>

      <div className="scope-actions">
        {toImport > 0 && (
          <Button type="button" size="pill" onClick={onImport}>
            Импортировать {toImport}
          </Button>
        )}
        <AlertDialogCancel variant="secondary" size="pill">
          {toImport > 0 ? 'Отмена' : 'Закрыть'}
        </AlertDialogCancel>
      </div>
    </>
  )
}
