import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import AuthField from '../components/AuthField.jsx'
import { signIn, validateLogin } from '../lib/auth.js'

// Экран «Вход» (PRD, раздел 3): mock-авторизация перед «Неделей».
export default function LoginScreen({ onSignedIn, onRegister }) {
  const [values, setValues] = useState({ login: '', password: '' })
  const [errors, setErrors] = useState({})
  const loginRef = useRef(null)
  const passwordRef = useRef(null)

  function setField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }))
    // «Неверный логин или пароль» относится к обоим полям — пропадает при любом изменении.
    setErrors((prev) =>
      prev.wrong ? {} : prev[name] ? { ...prev, [name]: undefined } : prev,
    )
  }

  function handleSubmit(e) {
    e.preventDefault()
    const found = validateLogin(values)
    if (found.login || found.password) {
      setErrors(found)
      ;(found.login ? loginRef : passwordRef).current?.focus()
      return
    }
    const user = signIn(values)
    if (!user) {
      setErrors({ wrong: true, password: 'Неверный логин или пароль' })
      passwordRef.current?.focus()
      return
    }
    onSignedIn(user)
  }

  return (
    <div className="screen auth-screen">
      <header className="auth-header">
        <h1 className="auth-title">My Planner</h1>
        <p className="auth-subtitle">Войдите, чтобы увидеть свою неделю</p>
      </header>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <AuthField
          ref={loginRef}
          id="login-login"
          label="Логин"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={20}
          value={values.login}
          onChange={(e) => setField('login', e.target.value)}
          error={errors.login}
          aria-invalid={errors.login || errors.wrong ? true : undefined}
        />
        <AuthField
          ref={passwordRef}
          id="login-password"
          label="Пароль"
          type="password"
          autoComplete="current-password"
          maxLength={64}
          value={values.password}
          onChange={(e) => setField('password', e.target.value)}
          error={errors.password}
        />

        <div className="auth-actions">
          <Button type="submit" size="pill" className="w-full">
            Войти
          </Button>
          <Button type="button" variant="secondary" size="pill" className="w-full" onClick={onRegister}>
            Создать аккаунт
          </Button>
        </div>
      </form>

      <div className="auth-notes">
        <p className="field-hint">Демо-аккаунт: demo / demo</p>
        <p className="field-hint">Профили учебные. Данные хранятся только в этом браузере.</p>
        <p className="field-hint">Используйте вымышленные данные и пароли.</p>
      </div>
    </div>
  )
}
