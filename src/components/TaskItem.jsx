import { useDraggable } from '@dnd-kit/core'
import { NotebookText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { getCategory } from '../lib/categories.js'
import { REPEAT_SHORT } from '../lib/recurrence.js'

// Таблетка дела (DESIGN.md → task-pill): рамка и подпись цвета категории.
// task — «дело дня» (для повторяющейся серии — конкретный день).
// Состав: чекбокс, время, название + метка повтора, иконка заметки, категория.
// Невыполненное дело можно перетащить на день в полосе дней (PRD, раздел 3):
// ручка — тело таблетки, чекбокс остаётся отдельным; выполненное не тащится.
export default function TaskItem({ task, onToggle, onOpen }) {
  const category = getCategory(task.category)
  const hasNote = Boolean(task.note && task.note.trim())
  const repeatLabel = task.isSeries ? REPEAT_SHORT[task.repeat] : null
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: task.key,
    data: { occ: task },
    disabled: task.done,
  })

  const className = ['task', task.done && 'is-done', isDragging && 'is-lifted'].filter(Boolean).join(' ')

  return (
    <li
      ref={setNodeRef}
      className={className}
      style={{ '--cat': category.color }}
      // Долгое нажатие на Android не открывает системное меню.
      onContextMenu={task.done ? undefined : (e) => e.preventDefault()}
    >
      <Checkbox
        className="task-check"
        checked={task.done}
        onCheckedChange={() => onToggle(task)}
        aria-label={`${task.done ? 'Снять отметку' : 'Отметить выполненным'}: ${task.title}`}
      />
      <button type="button" className="task-body" {...listeners} onClick={() => onOpen(task)}>
        <span className="task-time">{task.time ?? ''}</span>
        <span className="task-main">
          <span className="task-title">{task.title}</span>
          {repeatLabel && <span className="task-repeat-chip">{repeatLabel}</span>}
        </span>
        {hasNote && (
          <NotebookText className="task-note-icon" size={16} role="img" aria-label="Есть заметка" />
        )}
        <Badge className="task-cat h-auto bg-transparent px-0 py-0">{category.label}</Badge>
      </button>
    </li>
  )
}
