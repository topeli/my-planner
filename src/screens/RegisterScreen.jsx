import { useRef, useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import AuthField from '../components/AuthField.jsx'
import { NAME_MAX, signUp, validateRegistration } from '../lib/auth.js'

// Экран «Регистрация» (PRD, раздел 3): после успешной регистрации — сразу вход.
export default function RegisterScreen({ onSignedIn, onBack }) {
  const [values, setValues] = useState({ name: '', login: '', password: '' })
  const [errors, setErrors] = useState({})
  const refs = { name: useRef(null), login: useRef(null), password: useRef(null) }

  function setField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const found = validateRegistration(values)
    const first = ['name', 'login', 'password'].find((k) => found[k])
    if (first) {
      setErrors(found)
      refs[first].current?.focus()
      return
    }
    onSignedIn(signUp(values))
  }

  return (
    <div className="screen">
      <header className="form-header">
        <Button type="button" variant="secondary" size="pill" className="h-11 pr-4 pl-3" onClick={onBack}>
          <ChevronLeft />
          Назад
        </Button>
        <h1 className="form-title">Регистрация</h1>
      </header>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <AuthField
          ref={refs.name}
          id="reg-name"
          label="Имя"
          type="text"
          autoComplete="given-name"
          maxLength={NAME_MAX}
          value={values.name}
          onChange={(e) => setField('name', e.target.value)}
          error={errors.name}
          autoFocus
        />
        <AuthField
          ref={refs.login}
          id="reg-login"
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
          hint="Латинские буквы и цифры, от 3 до 20"
        />
        <AuthField
          ref={refs.password}
          id="reg-password"
          label="Пароль"
          type="password"
          autoComplete="new-password"
          maxLength={64}
          value={values.password}
          onChange={(e) => setField('password', e.target.value)}
          error={errors.password}
          hint="Не короче 4 символов"
        />

        <div className="auth-actions">
          <Button type="submit" size="pill" className="w-full">
            Зарегистрироваться
          </Button>
        </div>
      </form>

      <div className="auth-notes">
        <p className="field-hint">Профили учебные. Данные хранятся только в этом браузере.</p>
        <p className="field-hint">Используйте вымышленные данные и пароли.</p>
      </div>
    </div>
  )
}
