import { forwardRef } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FIELD } from './field.js'

// Поле формы «Вход» / «Регистрация»: подпись, поле, ошибка под ним
// (только после нажатия кнопки, DESIGN.md → «Состояния поля»).
const AuthField = forwardRef(function AuthField({ id, label, error, hint, ...props }, ref) {
  const metaId = `${id}-meta`
  return (
    <div className="field">
      <Label htmlFor={id} className="field-label">
        {label}
      </Label>
      <Input
        ref={ref}
        id={id}
        className={FIELD}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? metaId : undefined}
        {...props}
      />
      {(error || hint) && (
        <span id={metaId} className={error ? 'field-error' : 'field-hint'}>
          {error || hint}
        </span>
      )}
    </div>
  )
})

export default AuthField
