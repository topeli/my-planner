# План: переход интерфейса на shadcn/ui

## Context
Первая версия планировщика (`D:\planner`, React 19 + Vite 6, JavaScript) сделана
на своих HTML-элементах и одном `src/index.css`. По PRD (разд. 7) следующий шаг —
библиотека компонентов shadcn/ui. Цель: заменить элементы управления
компонентами shadcn, **сохранив** функции, тексты, сценарий, компоновку
экранов и данные в `localStorage` (ключи `planner:v1:local:*`). Новых функций
не добавляем. Основной цвет — **розовый** (решение пользователя); полноценная
тема будет позже в DESIGN.md.

## Проверка доступности (выполнена, только чтение)
- npm: `shadcn` 4.23.0, `tailwindcss` 4.3.5, `@tailwindcss/vite` 4.3.5,
  `class-variance-authority` 0.7.1, `clsx` 2.1.1, `tailwind-merge` 3.7.0,
  `lucide-react` 1.71.0, `tw-animate-css` 1.4.0, `radix-ui` 1.8.1 — всё доступно.
- Реестр компонентов `ui.shadcn.com/r/...` отвечает (HTTP 200).
- JavaScript без TypeScript поддерживается: в `components.json` ставится
  `"tsx": false`, CLI сам выдаёт `.jsx`. Нужны алиас `@/` → `src/`
  (`jsconfig.json` + `vite.config.js`) и Tailwind v4 через `@tailwindcss/vite`.

## Зависимости
| Пакет | Зачем |
|---|---|
| `tailwindcss`, `@tailwindcss/vite` (dev) | Tailwind v4 — нужен shadcn |
| `tw-animate-css` (dev) | анимации диалога и списка Select |
| `class-variance-authority`, `clsx`, `tailwind-merge` | варианты кнопок, функция `cn()` |
| `radix-ui` | основа Checkbox, Select, AlertDialog, Label |
| `lucide-react` | иконки ‹ › + и галочка/стрелка в Checkbox/Select |
| `shadcn` (через `npx`, не в зависимостях) | CLI для `init` и `add` |

Компоненты (`npx shadcn@latest add …`): `button input textarea label checkbox
select alert-dialog badge` → появятся в `src/components/ui/*.jsx` и
`src/lib/utils.js`.

## Что чем заменяем
| Где | Сейчас | Станет |
|---|---|---|
| Шапка ‹ › | `button.icon-btn` | `Button variant="outline" size="icon"` + иконки `ChevronLeft/Right`, те же aria-label |
| «Сегодня» | `button.text-btn` | `Button variant="outline"` |
| Чекбокс дела | `input[type=checkbox]` | `Checkbox` (`checked`, `onCheckedChange`), тот же aria-label |
| Метка категории | `span.task-cat` | `Badge`, фон = цвет категории |
| «+ Добавить дело» | `button.add-row` | `Button variant="outline"`, во всю ширину, пунктирная рамка |
| Плавающая «+» | `button.fab` | `Button size="icon"`, круглая, фиксированная, иконка `Plus`, aria-label «Добавить дело» |
| Название | `input` + подсказка | `Label` + `Input` с `aria-invalid` + тот же текст «Введите название» |
| Дата / Время | `input type=date/time` | `Input type="date"/"time"` — системные пикеры сохраняются |
| Категория | `<select>` | `Select` с цветной точкой у каждой категории |
| Заметка | `textarea` | `Textarea` |
| Сохранить / Отмена | `button.btn*` | `Button` (default) / `Button variant="outline"`; правило неактивной «Сохранить» не меняется |
| Удалить + подтверждение | `button` + `window.confirm` | `Button variant="destructive"` + `AlertDialog`: заголовок «Удалить это дело?», текст «Отменить удаление будет нельзя.», кнопки «Отмена» / «Удалить» |

**Оставляем своими (в shadcn нет подходящего):** ячейки полосы дней с тепловой
картой (обычные `<button>`, логика `heatLevel/countUndone` из
`src/lib/tasks.js` без изменений), строка дела как кнопка открытия, контейнер
экрана. Эмодзи 📝 оставляем.

**Сознательно не берём:** shadcn `Form` (тянет react-hook-form + zod, текущей
валидации достаточно); `Calendar`/`DatePicker` (меняет поведение выбора даты,
тянет react-day-picker) — можно предложить отдельно позже.

## Шаги
1. Сохранить этот план в `D:\planner\docs\shadcn-migration.md`; в PRD.md,
   раздел 11, добавить запись о начале перехода со ссылкой на файл.
2. Установить Tailwind: `npm i -D tailwindcss @tailwindcss/vite`; в
   `vite.config.js` — плагин `tailwindcss()` и `resolve.alias { '@': src }`;
   создать `jsconfig.json` с `paths: { "@/*": ["./src/*"] }`.
3. `npx shadcn@latest init` (Vite, JS, base color neutral) → `components.json`
   с `"tsx": false`, `src/lib/utils.js`, токены в `src/index.css`.
4. Тема: в `:root` задать `--primary` розовым (`#c2255c`, белый текст на нём
   читается, контраст > 4.5:1), `--ring` тем же; тепловую карту перевести в
   ту же розовую гамму (`--heat-1/2/3`, светлая → насыщенная). Цвета категорий
   (`src/lib/categories.js`) не трогаем.
5. `npx shadcn@latest add button input textarea label checkbox select alert-dialog badge`.
6. Заменить элементы по таблице в `src/screens/WeekScreen.jsx`,
   `src/components/TaskItem.jsx`, `src/screens/TaskScreen.jsx`
   (DayStrip — только стили ячеек, если нужно после preflight Tailwind).
7. `src/index.css`: после блока Tailwind/shadcn оставить классы компоновки
   (`.screen`, `.week-header`, `.day-strip`, `.day-cell*`, `.task*`, `.day*`,
   `.field-row`, `.form-actions`), удалить стили заменённых элементов
   (`.icon-btn`, `.text-btn`, `.btn*`, `.field input…`, `.task-check`,
   `.task-cat`, `.add-row`, `.fab`). Размеры и отступы компоновки те же.
8. Не меняются: `src/lib/storage.js`, `dates.js`, `tasks.js`, `seed.js`,
   `categories.js`, `src/hooks/useTasks.js`, `src/App.jsx`.
9. В CLAUDE.md добавить строку: компоненты shadcn лежат в `src/components/ui`,
   добавлять через `npx shadcn@latest add`.
10. Записать результат в PRD.md, раздел 11.

## Проверка
- `npm run build` без ошибок, в консоли браузера ошибок нет.
- **Не очищая** `localStorage` перед переходом: старые дела после обновления
  на месте (данные совместимы).
- Проверки 1–4 из раздела 8 PRD на ширине 375 px (сохранение, выполнение,
  перенос + отсутствие горизонтальной прокрутки, валидация названия).
- Удаление: «Удалить» → диалог; «Отмена» — дело остаётся; «Удалить» — дело
  исчезает, счётчик дня уменьшается.
- Select категории открывается касанием и с клавиатуры, выбранная категория
  сохраняется.
- Сравнить скриншоты до и после: компоновка экранов та же.

## Результат (2026-11-10)
Статус: **выполнено**, проверено в браузере на ширине 375 px.

Итоговые зависимости: `tailwindcss` 4.3.5, `@tailwindcss/vite` 4.3.5 (dev);
`radix-ui` 1.8.1, `lucide-react` 1.71.0, `class-variance-authority` 0.7.1,
`cn` 0.5.2, `tw-animate-css` 1.4.0, `shadcn` 4.23.0.

Отличия от плана:
- `cn` (официальный пакет shadcn) вместо `clsx` + `tailwind-merge`: так
  сгенерировал CLI 4.23. `src/lib/utils.js` реэкспортирует `cn` из него.
- `shadcn` попал в зависимости: из него подключается `shadcn/tailwind.css`.
- `init` теперь требует preset, выбран **Nova** (Radix + Lucide). Шрифт Geist,
  который он добавил, удалён, остался системный.
- Тёмная тема (`.dark`) из сгенерированного CSS убрана, её нет в первой версии.
- В `vite.config.js` добавлен `optimizeDeps.include`: без него после установки
  пакетов в браузере была ошибка «Invalid hook call».
- Компоненты Nova по умолчанию 32 px, поэтому кнопкам и полям через `className`
  задана прежняя высота 40–44 px. Компоновка экранов та же.
