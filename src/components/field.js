// Поле ввода по DESIGN.md (input, input-error-ring, input-disabled).
// Кольцо фокуса — 2px primary, ошибки — 2px error (Tailwind ring без размытия).
// Общее для форм «Дело», «Вход» и «Регистрация».
export const FIELD =
  'h-12 rounded-2xl border-0 bg-input px-4 text-base focus-visible:ring-2 focus-visible:ring-primary ' +
  'aria-invalid:ring-2 aria-invalid:ring-destructive focus-visible:aria-invalid:ring-destructive ' +
  'disabled:bg-input disabled:opacity-60'
