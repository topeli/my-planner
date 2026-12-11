import { useState } from 'react'
import { useTasks } from './hooks/useTasks.js'
import { restoreSession, signOut } from './lib/auth.js'
import { toISODate } from './lib/dates.js'
import { getOccurrence } from './lib/recurrence.js'
import LoginScreen from './screens/LoginScreen.jsx'
import RegisterScreen from './screens/RegisterScreen.jsx'
import WeekScreen from './screens/WeekScreen.jsx'
import TaskScreen from './screens/TaskScreen.jsx'

// Навигация без роутера (PRD, раздел 7).
// Без вошедшего пользователя: экран 'login' | 'register'.
// После входа — Planner с key={user.id}: дела и выбранный день каждого
// пользователя живут отдельно и сбрасываются при выходе.
export default function App() {
  const [user, setUser] = useState(restoreSession)
  const [authScreen, setAuthScreen] = useState('login')

  if (!user) {
    return authScreen === 'register' ? (
      <RegisterScreen onSignedIn={setUser} onBack={() => setAuthScreen('login')} />
    ) : (
      <LoginScreen onSignedIn={setUser} onRegister={() => setAuthScreen('register')} />
    )
  }

  return (
    <Planner
      key={user.id}
      user={user}
      onSignOut={() => {
        signOut()
        setAuthScreen('login')
        setUser(null)
      }}
    />
  )
}

// { screen: 'week' } | { screen: 'task', seriesId?, originalDate?, date? }.
// Дело открывается как «дело дня»: id серии + исходная дата дня.
// Выбранный день живёт здесь, поэтому после формы возвращаемся на ту же неделю и день.
function Planner({ user, onSignOut }) {
  const {
    tasks,
    storageWarning,
    addTask,
    saveOccurrence,
    deleteOccurrence,
    toggleOccurrence,
    moveOccurrence,
    previewImport,
    importSchedule,
  } = useTasks(user.id)
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()))
  const [view, setView] = useState({ screen: 'week' })

  const goWeek = () => setView({ screen: 'week' })

  if (view.screen === 'task') {
    const series = view.seriesId ? tasks.find((t) => t.id === view.seriesId) : null
    const occurrence = series ? getOccurrence(series, view.originalDate) : null
    if (!view.seriesId || occurrence) {
      return (
        <TaskScreen
          key={occurrence?.key ?? 'new'}
          occurrence={occurrence}
          defaultDate={view.date ?? selectedDate}
          onSave={(values, scope) => {
            const saved = occurrence ? saveOccurrence(occurrence, values, scope) : addTask(values)
            if (saved) goWeek()
            return saved
          }}
          onDelete={
            occurrence
              ? (scope) => {
                  deleteOccurrence(occurrence, scope)
                  goWeek()
                }
              : undefined
          }
          onCancel={goWeek}
        />
      )
    }
  }

  return (
    <WeekScreen
      user={user}
      onSignOut={onSignOut}
      tasks={tasks}
      storageWarning={storageWarning}
      selectedDate={selectedDate}
      onSelectDate={setSelectedDate}
      onToggle={toggleOccurrence}
      onMoveTask={moveOccurrence}
      onOpenTask={(occ) =>
        setView({ screen: 'task', seriesId: occ.seriesId, originalDate: occ.originalDate })
      }
      onAddTask={(date) => setView({ screen: 'task', date })}
      onPreviewImport={previewImport}
      onImportSchedule={importSchedule}
    />
  )
}
