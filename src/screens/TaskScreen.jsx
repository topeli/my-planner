import { useRef, useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { CATEGORIES, DEFAULT_CATEGORY } from '../lib/categories.js'
import { toISODate } from '../lib/dates.js'
import { repeatOptions } from '../lib/recurrence.js'
import { isNoteOnlyChange } from '../lib/series.js'
import { FIELD } from '../components/field.js'

const TITLE_MAX = 120
const TITLE_COUNTER_FROM = 100
const TIME_RE = /^\d{2}:\d{2}$/

// Значения формы для сравнения «есть ли изменения» (пробелы по краям названия
// не считаются — при сохранении они всё равно обрезаются).
function normalize(v) {
  return [v.title.trim(), v.date, v.time || '', v.repeat, v.category, v.note]
}

function sameValues(a, b) {
  const x = normalize(a)
  const y = normalize(b)
  return x.every((value, i) => value === y[i])
}

// Создание и редактирование дела (PRD, раздел 3, экран 2).
// occurrence — «дело дня» (для повторяющейся серии — конкретный день) или null.
export default function TaskScreen({ occurrence, defaultDate, onSave, onCancel, onDelete }) {
  const task = occurrence
  const isEdit = Boolean(task)
  const isDone = Boolean(task?.done)
  const isSeries = Boolean(task?.isSeries)
  const todayISO = toISODate(new Date())

  const [initial] = useState(() => ({
    title: task?.title ?? '',
    date: task?.date ?? defaultDate,
    time: task?.time ?? '',
    repeat: task?.repeat ?? 'none',
    category: task?.category ?? DEFAULT_CATEGORY,
    note: task?.note ?? '',
  }))
  const [values, setValues] = useState(initial)
  // Ошибки появляются только после нажатия «Сохранить».
  const [errors, setErrors] = useState({})
  const [saveFailed, setSaveFailed] = useState(false)
  const [confirmExit, setConfirmExit] = useState(false)
  // Окно выбора для дня серии: { mode: 'save', values } | { mode: 'delete' } | null.
  const [scopeDialog, setScopeDialog] = useState(null)

  const titleRef = useRef(null)
  const dateRef = useRef(null)
  const timeRef = useRef(null)

  const dirty = !sameValues(values, initial)
  // Новое дело — «Сохранить» активна всегда; существующее — только при изменениях.
  const canSave = isEdit ? dirty : true
  const isPastOccurrence = isEdit && task.date < todayISO
  const followingLabel = isPastOccurrence ? 'Сегодня и далее' : 'Это и все следующие'

  function clearError(name) {
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  function setField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }))
    clearError(name)
  }

  function validate() {
    const found = {}
    // У выполненного дела меняется только заметка — остальное не проверяем.
    if (isDone) return found

    const title = values.title.trim()
    if (!title) found.title = 'Введите название'
    else if (title.length > TITLE_MAX) found.title = 'Название не длиннее 120 символов'

    const keepsOwnPastDate = isEdit && values.date === initial.date
    if (!values.date) found.date = 'Выберите дату'
    else if (values.date < todayISO && !keepsOwnPastDate) found.date = 'Нельзя выбрать прошедший день'

    const timeInput = timeRef.current
    if (timeInput?.validity.badInput || (values.time && !TIME_RE.test(values.time))) {
      found.time = 'Введите время полностью или очистите поле'
    }
    return found
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!canSave) return
    const found = validate()
    const firstInvalid = found.title ? titleRef : found.date ? dateRef : found.time ? timeRef : null
    if (firstInvalid) {
      setErrors(found)
      firstInvalid.current?.focus()
      return
    }
    const result = {
      title: values.title.trim(),
      date: values.date,
      time: values.time || null,
      repeat: values.repeat,
      category: values.category,
      note: values.note,
    }
    // День серии: изменение только заметки — сразу для этого дня, иначе выбор.
    if (isSeries && !isNoteOnlyChange(task, result)) {
      setScopeDialog({ mode: 'save', values: result })
      return
    }
    save(result, null)
  }

  function save(result, scope) {
    setSaveFailed(onSave(result, scope) === false)
  }

  // «‹ Назад» и «Отмена»: без изменений — сразу выход, с изменениями — вопрос.
  function requestExit() {
    if (dirty) setConfirmExit(true)
    else onCancel()
  }

  function applyScope(scope) {
    const dialog = scopeDialog
    setScopeDialog(null)
    if (dialog?.mode === 'save') save(dialog.values, scope)
    else if (dialog?.mode === 'delete') onDelete(scope)
  }

  const titleLength = values.title.length
  const showCounter = !isDone && titleLength >= TITLE_COUNTER_FROM
  // Выполненное дело: неактивные поля ссылаются на общую подсказку.
  const doneHint = isDone ? 'done-hint' : undefined
  // «Только это» недоступна при смене периодичности.
  const canScopeThis = scopeDialog?.mode !== 'save' || scopeDialog.values.repeat === task?.repeat

  return (
    <div className="screen">
      <header className="form-header">
        <Button
          type="button"
          variant="secondary"
          size="pill"
          className="h-11 pr-4 pl-3"
          onClick={requestExit}
        >
          <ChevronLeft />
          Назад
        </Button>
        <h1 className="form-title">{isEdit ? 'Дело' : 'Новое дело'}</h1>
      </header>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <Label htmlFor="task-title" className="field-label">
            Название
          </Label>
          <Input
            ref={titleRef}
            id="task-title"
            type="text"
            className={FIELD}
            value={values.title}
            maxLength={TITLE_MAX}
            disabled={isDone}
            onChange={(e) => setField('title', e.target.value)}
            autoFocus={!isEdit}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={doneHint ?? 'title-meta'}
          />
          {(errors.title || showCounter) && (
            <div className="field-meta" id="title-meta">
              {errors.title ? (
                <span className="field-error">{errors.title}</span>
              ) : (
                titleLength >= TITLE_MAX && <span className="field-hint">Максимум 120 символов</span>
              )}
              {showCounter && (
                <span className="field-counter">
                  {titleLength} / {TITLE_MAX}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="field-row">
          <div className="field">
            <Label htmlFor="task-date" className="field-label">
              Дата
            </Label>
            <Input
              ref={dateRef}
              id="task-date"
              type="date"
              className={FIELD}
              value={values.date}
              min={isDone ? undefined : todayISO}
              disabled={isDone}
              onChange={(e) => setField('date', e.target.value)}
              aria-invalid={errors.date ? true : undefined}
              aria-describedby={doneHint ?? (errors.date ? 'date-meta' : undefined)}
            />
          </div>

          <div className="field">
            <Label htmlFor="task-time" className="field-label">
              Время
            </Label>
            <Input
              ref={timeRef}
              id="task-time"
              type="time"
              className={FIELD}
              value={values.time}
              disabled={isDone}
              onChange={(e) => setField('time', e.target.value)}
              onKeyDown={() => clearError('time')}
              aria-invalid={errors.time ? true : undefined}
              aria-describedby={doneHint ?? (errors.time ? 'time-meta' : undefined)}
            />
          </div>
        </div>

        {/* Ошибки даты и времени — на всю ширину под строкой полей. */}
        {(errors.date || errors.time) && (
          <div className="field-notes">
            {errors.date && (
              <span className="field-error" id="date-meta">
                {errors.date}
              </span>
            )}
            {errors.time && (
              <span className="field-error" id="time-meta">
                {errors.time}
              </span>
            )}
          </div>
        )}

        <div className="field">
          <Label htmlFor="task-repeat" className="field-label">
            Повтор
          </Label>
          <Select
            value={values.repeat}
            onValueChange={(v) => setField('repeat', v)}
            disabled={isDone}
          >
            <SelectTrigger
              id="task-repeat"
              className={`${FIELD} w-full`}
              aria-describedby={doneHint}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {repeatOptions(values.date).map((o) => (
                <SelectItem key={o.id} value={o.id} className="py-2.5 text-base">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="field">
          <Label htmlFor="task-category" className="field-label">
            Категория
          </Label>
          <Select
            value={values.category}
            onValueChange={(v) => setField('category', v)}
            disabled={isDone}
          >
            <SelectTrigger
              id="task-category"
              className={`${FIELD} w-full`}
              aria-describedby={doneHint}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.id} value={c.id} className="py-2.5 text-base">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: c.color }}
                    aria-hidden="true"
                  />
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isDone && (
            <span className="field-hint" id="done-hint">
              Дело выполнено. Чтобы изменить его, снимите отметку „выполнено“
            </span>
          )}
        </div>

        <div className="field">
          <Label htmlFor="task-note" className="field-label">
            Заметка
          </Label>
          <Textarea
            id="task-note"
            className="min-h-28 rounded-2xl border-0 bg-input px-4 py-3 text-base focus-visible:ring-2 focus-visible:ring-primary"
            rows={5}
            value={values.note}
            onChange={(e) => setField('note', e.target.value)}
          />
        </div>

        {saveFailed && (
          <p className="field-error" role="alert">
            Не удалось сохранить дело в браузере. Введённые данные остались в форме. Попробуйте ещё раз.
          </p>
        )}

        <div className="form-actions">
          <Button type="submit" size="pill" disabled={!canSave} className="disabled:opacity-40">
            Сохранить
          </Button>
          <Button type="button" variant="secondary" size="pill" onClick={requestExit}>
            Отмена
          </Button>
        </div>

        {isEdit && isSeries && (
          <Button
            type="button"
            variant="destructive"
            size="pill"
            onClick={() => setScopeDialog({ mode: 'delete' })}
          >
            Удалить
          </Button>
        )}

        {isEdit && !isSeries && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="destructive" size="pill">
                Удалить
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Удалить это дело?</AlertDialogTitle>
                <AlertDialogDescription>Отменить удаление будет нельзя.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel variant="secondary" size="pill">
                  Отмена
                </AlertDialogCancel>
                <AlertDialogAction variant="destructive" size="pill" onClick={() => onDelete(null)}>
                  Удалить
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </form>

      {/* Окно выбора для дня повторяющегося дела (DESIGN.md → dialog-scope). */}
      <AlertDialog open={Boolean(scopeDialog)} onOpenChange={(open) => !open && setScopeDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {scopeDialog?.mode === 'delete' ? 'Удалить повторяющееся дело?' : 'Изменить повторяющееся дело'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isPastOccurrence
                ? 'Прошедшие дни серии не изменятся.'
                : 'Выберите, к каким дням серии это относится.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="scope-actions">
            {canScopeThis && (
              <Button
                type="button"
                variant={scopeDialog?.mode === 'delete' ? 'destructive' : 'secondary'}
                size="pill"
                onClick={() => applyScope('this')}
              >
                Только это
              </Button>
            )}
            <Button
              type="button"
              variant={scopeDialog?.mode === 'delete' ? 'destructive' : 'default'}
              size="pill"
              onClick={() => applyScope('following')}
            >
              {followingLabel}
            </Button>
            <AlertDialogCancel variant="secondary" size="pill">
              Отмена
            </AlertDialogCancel>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Выход с несохранёнными правками (PRD, раздел 3). */}
      <AlertDialog open={confirmExit} onOpenChange={setConfirmExit}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Отменить изменения?</AlertDialogTitle>
            <AlertDialogDescription>Внесённые изменения не сохранятся.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="secondary" size="pill">
              Продолжить
            </AlertDialogCancel>
            <AlertDialogAction variant="destructive" size="pill" onClick={onCancel}>
              Отменить изменения
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
