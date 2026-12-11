---
version: alpha
name: My Planner — тёмная пастель
description: Тёмный мобильный планировщик недели. Один акцент — розовый, пастельные рамки категорий, сильные скругления, без теней.
colors:
  # Основа (тёмная тема — единственная)
  background: "#141118"
  surface: "#1f1b24"
  surface-high: "#2b2631"
  on-surface: "#f4f1f6"
  on-surface-variant: "#b5aebd"
  outline-done: "#4f4858"
  # Единственный акцент
  primary: "#ff7aa8"
  on-primary: "#1a0f14"
  # Только для ошибок и удаления
  error: "#ff6b6b"
  error-container: "#3a1d22"
  # Тепловая карта (число невыполненных дел дня)
  heat-0: "#2b2631"
  heat-1: "#4a2636"
  heat-2: "#7c3155"
  heat-3: "#e0457f"
  # Бейдж-счётчик на кружке дня
  badge: "#f4f1f6"
  on-badge: "#16131a"
  # Категории — пастель, не розовые
  category-work: "#d9d4e0"
  category-study: "#9fc3ff"
  category-meeting: "#8ee3d2"
  category-personal: "#c8b6ff"
  category-sport: "#d5ef8c"
  category-hobby: "#ffcf8f"
typography:
  headline-lg:
    fontFamily: Manrope
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Manrope
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.25
  title-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.3
  title-md-strong:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: 800
    lineHeight: 1.3
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.35
  body-sm:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.35
    fontFeature: '"tnum" 1'
  label-md:
    fontFamily: Manrope
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.2
  label-sm:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.2
  label-chip:
    fontFamily: Manrope
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.2
  label-xs:
    fontFamily: Manrope
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1
rounded:
  md: 16px
  lg: 24px
  full: 9999px
spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  gutter: 16px
  day-gap: 4px
  max-width: 480px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 16px
  button-secondary:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 16px
  button-icon:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
    size: 44px
  button-destructive:
    backgroundColor: "{colors.error-container}"
    textColor: "{colors.error}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 48px
  # «‹ Назад» вверху формы: вторичная таблетка 44px, иконка + текст.
  button-back:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 16px
  # «Выйти» в строке пользователя: текстовая кнопка без заливки,
  # иконка LogOut + текст, зона касания 44px.
  button-text:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface-variant}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 12px
  # Имя вошедшего над шапкой недели (обрезается многоточием).
  user-name:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface-variant}"
    typography: "{typography.body-sm}"
  add-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 52px
    padding: 16px
  day-circle:
    backgroundColor: "{colors.heat-0}"
    textColor: "{colors.on-surface}"
    typography: "{typography.title-md}"
    rounded: "{rounded.full}"
    size: 38px
  day-circle-heat-1:
    backgroundColor: "{colors.heat-1}"
    textColor: "{colors.on-surface}"
  day-circle-heat-2:
    backgroundColor: "{colors.heat-2}"
    textColor: "{colors.on-surface}"
  day-circle-heat-3:
    backgroundColor: "{colors.heat-3}"
    textColor: "{colors.on-primary}"
  # Выбранный день: цвет заливки и числа — по тепловой карте,
  # выбор показывают розовое кольцо и жирное число.
  day-circle-selected:
    typography: "{typography.title-md-strong}"
  day-circle-selected-ring:
    backgroundColor: "{colors.primary}"
    size: 2px
  day-badge:
    backgroundColor: "{colors.badge}"
    textColor: "{colors.on-badge}"
    typography: "{typography.label-xs}"
    rounded: "{rounded.full}"
    height: 16px
    width: 16px
    padding: 4px
  task-pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    height: 52px
    padding: 16px
  task-pill-done:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-variant}"
  # Рамка таблетки 1.5px. В спецификации нет свойства borderColor,
  # поэтому цвет рамки задан как заливка «полосы рамки».
  task-pill-frame-done:
    backgroundColor: "{colors.outline-done}"
    size: 1.5px
  task-pill-frame-work:
    backgroundColor: "{colors.category-work}"
    size: 1.5px
  task-pill-frame-study:
    backgroundColor: "{colors.category-study}"
    size: 1.5px
  task-pill-frame-meeting:
    backgroundColor: "{colors.category-meeting}"
    size: 1.5px
  task-pill-frame-personal:
    backgroundColor: "{colors.category-personal}"
    size: 1.5px
  task-pill-frame-sport:
    backgroundColor: "{colors.category-sport}"
    size: 1.5px
  task-pill-frame-hobby:
    backgroundColor: "{colors.category-hobby}"
    size: 1.5px
  category-label-work:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.category-work}"
    typography: "{typography.label-sm}"
  category-label-study:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.category-study}"
    typography: "{typography.label-sm}"
  category-label-meeting:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.category-meeting}"
    typography: "{typography.label-sm}"
  category-label-personal:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.category-personal}"
    typography: "{typography.label-sm}"
  category-label-sport:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.category-sport}"
    typography: "{typography.label-sm}"
  category-label-hobby:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.category-hobby}"
    typography: "{typography.label-sm}"
  checkbox:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
    size: 22px
  checkbox-checked:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  input:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    height: 48px
    padding: 16px
  # Ошибка поля — только после нажатия «Сохранить»: обводка 2px error.
  input-error-ring:
    backgroundColor: "{colors.error}"
    size: 2px
  # Неактивное поле (название, дата, время, категория выполненного дела):
  # тот же фон, приглушённый текст, прозрачность 60%.
  input-disabled:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.on-surface-variant}"
  field-error:
    backgroundColor: "{colors.background}"
    textColor: "{colors.error}"
    typography: "{typography.body-sm}"
  field-hint:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface-variant}"
    typography: "{typography.body-sm}"
  select-content:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
  dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 24px
  # Окно выбора для повторяющегося дела: кнопки-таблетки во всю ширину
  # друг под другом — основное действие, второе действие, «Отмена».
  dialog-scope:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 24px
  # Метка повтора после названия: текстовая капсула без заливки
  # (фон таблетки), тонкая серая обводка 1px outline-done, не переносится.
  repeat-chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-variant}"
    typography: "{typography.label-chip}"
    rounded: "{rounded.full}"
    height: 18px
    padding: 6px
  repeat-chip-outline:
    backgroundColor: "{colors.outline-done}"
    size: 1px
  # Перетаскивание дела на день. «Приподнятая» таблетка над пальцем:
  # компактная, время и название в одну строку, рамка цвета категории,
  # без тени.
  task-pill-lifted:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
    height: 44px
    width: 200px
    padding: 14px
  # Подпись дня под пальцем в приподнятой таблетке («→ Чт, 19»).
  task-pill-lifted-target:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.primary}"
    typography: "{typography.label-sm}"
  # День под пальцем: кольцо 2px primary с зазором 2px, кружок ×1.15.
  day-circle-drop-ring:
    backgroundColor: "{colors.primary}"
    size: 2px
  # Стрелка ‹ / › под пальцем (неделя листается): то же кольцо.
  button-icon-drop-ring:
    backgroundColor: "{colors.primary}"
    size: 2px
  # «Импорт расписания» внизу «Недели»: неяркая текстовая кнопка, как
  # «Выйти» (без заливки, вторичный текст), иконка CalendarPlus + текст,
  # по центру, зона касания 44px, отступ сверху 16px.
  button-import:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface-variant}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 12px
  # Окно импорта — как окно выбора (dialog-scope).
  import-dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 24px
  # Строки «Новых 15», «Пропущено прошедших 2»: подпись вторичным цветом,
  # число справа — основной цвет, жирное, табличные цифры.
  import-stat:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-variant}"
    typography: "{typography.body-sm}"
  import-count:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
  # Иконка заметки (lucide NotebookText) перед подписью категории.
  note-icon:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-variant}"
    size: 16px
---

## Overview

Тёмный, спокойный, «таблеточный» интерфейс для одной студентки на телефоне.
Основа — образцы в `docs/`:

- `reference-layout.png` — компоновка и формы: полоса дней кружками, дела
  горизонтальными таблетками, сильные скругления, плоские элементы без теней.
- `reference-days.png` — как окрашиваются дни: заливка кружка цветом,
  выбранный день — кольцом вокруг кружка. Образец для тепловой карты.
- `reference-colors.png` — настроение: тёмный фон, светлый текст, пастельные
  цветные элементы.

Из образцов **не** переносим: аватары, поиск, уведомления, приоритеты,
участников, теги, приветствие, временную шкалу по часам.

Стиль одной фразой: тёмный экран, розовый — единственный акцент (кнопки,
выбранный день, фокус), тепловая карта в розовой гамме, категории
различаются пастельными рамками. Светлой темы и переключателя тем нет.

Описаны экраны «Вход», «Регистрация» (mock-авторизация), «Неделя» (с окном
импорта расписания) и
«Дело». Экраны входа собраны из тех же токенов, что и форма дела: новых
цветов нет.

## Colors

- **Фон и поверхности.** `background` — экран, `surface` — таблетки дел и
  «+ Добавить дело», `surface-high` — поля ввода, иконки-кнопки, пустые
  кружки дней. Глубину передают тоном, а не тенями.
- **Текст.** `on-surface` — основной (контраст 15–17:1), `on-surface-variant`
  — вторичный: время, прогресс «N/M выполнено», выполненные дела (6.9–8.7:1).
- **Акцент `primary` (розовый).** Основная кнопка, текст «+ Добавить дело»,
  кольцо выбранного дня, отмеченный чекбокс, кольцо фокуса.
  На розовом всегда тёмный текст `on-primary` (7.7:1).
- **Ошибки `error`.** Только кнопки «Удалить» / «Отменить изменения» (на
  `error-container`, 5.5:1), обводка поля с ошибкой и тексты ошибок под полями
  (6.7:1 на фоне). Обычные подсказки под полями (счётчик «N / 120», подсказка
  под неактивными полями выполненного дела) — `on-surface-variant`, не красные.
- **Тепловая карта.** Заливка кружка дня по числу **невыполненных** дел:
  0 → `heat-0` (нейтральный), 1–2 → `heat-1`, 3–4 → `heat-2`, 5+ → `heat-3`.
  На `heat-0…2` светлый текст (7.7–13:1), на `heat-3` тёмный `on-primary`
  (4.75:1).
- **Категории — пастель, не розовые.** Используются как цвет рамки таблетки
  дела (1.5px) и текста метки категории внутри неё. Контраст на `surface`
  9.3–13.3:1:
  Работа `category-work` (светлый серо-лавандовый), Учёба `category-study`
  (голубой), Встреча `category-meeting` (мятно-бирюзовый), Личное
  `category-personal` (лавандовый), Спорт `category-sport` (лайм),
  Увлечения `category-hobby` (персиковый).

## Typography

Шрифт **Manrope** (variable, кириллица), подключается локально через
`@fontsource-variable/manrope`; запасной — системный sans-serif.

| Токен | Где |
|---|---|
| `headline-lg` 22/700 | диапазон недели в шапке, «My Planner» на экране «Вход» |
| `headline-md` 20/700 | заголовок формы «Новое дело» / «Дело», «Регистрация» |
| `title-md` 16/700 | заголовок дня, число в кружке |
| `title-md-strong` 16/800 | число в кружке выбранного дня |
| `body-md` 16/500 | название дела, поля ввода |
| `body-sm` 14/500, табличные цифры | время дела, прогресс, вторичный текст, имя пользователя, подзаголовок и подсказки «Входа» |
| `label-md` 15/600 | кнопки, «+ Добавить дело» |
| `label-sm` 12/600 | дни недели над кружками, метка категории, подписи полей |
| `label-chip` 11/600 | метка повтора в строке дела |
| `label-xs` 11/700 | число в бейдже-счётчике |

Минимальный размер текста — 11px и только для бейджа-счётчика и метки
повтора; всё остальное ≥ 12px.
Поля ввода — 16px, чтобы iOS не увеличивал страницу при фокусе.

## Layout

- Одна колонка шириной до `max-width` (480px) по центру; боковые поля
  `gutter` 16px. Шаг сетки 4px (`xs`), основные отступы 8/12/16/24.
- **Строка пользователя** над шапкой недели: прижата вправо, имя
  (`user-name`) и «Выйти» (`button-text`) с промежутком 4px, высота 44px,
  до шапки 4px. Длинное имя обрезается многоточием, «Выйти» не сжимается.
- **Шапка недели:** `‹` · диапазон дат · `›` · «Сегодня», между элементами 8px.
- **Полоса дней:** 7 колонок с промежутком `day-gap` 4px. Над кружком —
  день недели (`label-sm`, `on-surface-variant`), ниже — кружок 38px с числом.
  Расчёт для 360px: (360 − 2·16 − 6·4) / 7 ≈ 43.4px на колонку, поэтому
  кружок 38px оставляет по 2.7px с каждой стороны.
- **Бейдж-счётчик** высотой 16px в правом верхнем углу кружка. Его **правый
  край закреплён** не дальше 2px за правым краем кружка, то есть внутри
  колонки (≤ 21.7px от центра). Однозначное число — круг 16px; при двух и
  более цифрах бейдж становится таблеткой (поля 4px, около 21–22px) и растёт
  **влево**, внутрь кружка, а не наружу. Бейджи соседних дней не касаются
  (на 360px между ними ≥ 27px, с двузначным бейджем ≥ 22px). У дня без
  невыполненных дел бейджа нет.
- **Список дня:** таблетки дел друг под другом с промежутком 8px, затем
  «+ Добавить дело» такой же формы (только для сегодня и будущих дней).
  Ниже через 16px, по центру — «Импорт расписания» (`button-import`, на
  любом дне).
  Снизу экрана запас 24px (плавающей «+» нет).
- **Форма дела:** вверху «‹ Назад» (`button-back`), под ней через 12px
  заголовок. Поля друг под другом с промежутком 16px, «Дата» и «Время»
  в одной строке (2 колонки, промежуток 12px), кнопки «Сохранить» и
  «Отмена» в одной строке, «Удалить» отдельной строкой на всю ширину.
  Подсказки и ошибки — сразу под полем, через 6px.
- **Экран «Вход»:** сверху отступ 48px (2 × `xl`), заголовок
  «My Planner» (`headline-lg`), под ним через 8px подзаголовок (`body-sm`,
  `on-surface-variant`), до полей 24px. Поля «Логин» и «Пароль» как в форме
  дела (промежуток 16px), затем через 8px кнопки во всю ширину друг под
  другом с промежутком 12px: «Войти» (`button-primary`), «Создать аккаунт»
  (`button-secondary`). Ниже через 24px — подсказки по центру (`field-hint`).
- **Экран «Регистрация»:** как форма дела — «‹ Назад» (`button-back`),
  заголовок «Регистрация» (`headline-md`), поля «Имя», «Логин», «Пароль»
  с постоянными подсказками `field-hint` под логином и паролем (при ошибке
  на их месте `field-error`), «Зарегистрироваться» (`button-primary`) во
  всю ширину, ниже по центру подсказка о хранении данных.
- **Во время перетаскивания** шапка недели и полоса дней прилипают к верху
  экрана (фон `background`, без тени и разделителя), поэтому полоса видна и
  при прокрученном длинном списке. В покое раскладка та же, что без
  перетаскивания.
- Зоны касания не меньше 44×44px (кружок дня 38px + подписи дают колонку
  высотой больше 60px; чекбокс 22px с расширенной зоной касания).

## Elevation & Depth

Теней нет нигде, включая диалоги и выпадающий список. Глубина
передаётся только тоном заливки: `background` → `surface` → `surface-high`.
Затемнение под диалогом — сплошная заливка `background` с прозрачностью 70%,
без размытия.

## Shapes

- `full` (таблетки и круги): кнопки, таблетки дел, «+ Добавить дело»,
  кружки дней, бейдж, чекбокс, метки категорий, «‹ Назад».
- `md` 16px: поля ввода, триггер и список категорий.
- `lg` 24px: диалоги подтверждения (удаление, «Отменить изменения?»).
- Острых углов нет. Рамки только у таблеток дел (1.5px, цвет категории или
  `outline-done`), у фокуса (2px `primary`) и у поля с ошибкой (2px `error`).

## Components

- **Кружок дня.** Заливка по тепловой карте (`day-circle`, `-heat-1…3`).
  **Выбранный день** — розовое кольцо 2px `primary` с зазором 2px цвета фона
  вокруг кружка (`day-circle-selected-ring`, как halo в `reference-days.png`)
  и жирное число (`title-md-strong`, 800). Заливка **и цвет числа** остаются по
  тепловой карте, поэтому выбор не путается с загруженностью, а число всегда
  читается (на `heat-3` оно тёмное).
  **Сегодня** — число подчёркнуто линией 2px цвета текста кружка.
- **Бейдж-счётчик** (`day-badge`): светлый, с тёмной цифрой и обводкой 2px
  цвета фона, поэтому отделён и от кружка, и от розового кольца. Показывает
  **точное** число невыполненных дел; при двух цифрах — таблетка, растущая
  влево (см. Layout).
- **Таблетка дела** (`task-pill`): заливка `surface`, рамка 1.5px цвета
  категории, светлый текст. Внутри слева направо: чекбокс, время
  (`body-sm`, `on-surface-variant`), название, сразу после него у
  повторяющегося дела — **метка повтора** (`repeat-chip`): текстовая капсула
  «каждый день» / «по будням» / «каждую неделю» / «каждый месяц», 11px
  (`label-chip`), текст `on-surface-variant` (7.9:1), без заливки, обводка
  1px `outline-done`, скругление `full`, высота 18px, поля 6px, текст внутри
  не переносится. Если капсула не помещается в строке с названием, она
  целиком переходит на следующую строку. Затем, если есть заметка, **иконка
  заметки** (`note-icon`: lucide `NotebookText`, 16px, `on-surface-variant`,
  подпись для экранного диктора «Есть заметка»), и метка категории (текст
  `label-sm` цвета категории). **Название в списке — не больше 2 строк**,
  остальное обрезается многоточием (`line-clamp: 2`); полностью название
  видно в форме дела. Таблетка — 1–2 строки названия (52–74px), с меткой
  повтора под длинным названием — до ~96px; скругление остаётся «таблеткой».
- **Выполненное дело** (`task-pill-done`): рамка `outline-done`, текст
  `on-surface-variant` и зачёркнут, метка категории тоже приглушена.
- **Чекбокс**: круглый, пустой — `surface-high` с обводкой
  `on-surface-variant`; отмеченный — `primary` с тёмной галочкой.
- **Кнопки**: основная (`button-primary`), вторичная (`button-secondary`),
  иконки ‹ › (`button-icon`), «‹ Назад» (`button-back`), удаление и «Отменить
  изменения» (`button-destructive`), «Выйти» (`button-text`: без заливки,
  вторичный текст и иконка `LogOut` 16px, при наведении текст `on-surface`). Неактивная «Сохранить» — та же форма
  с прозрачностью 40%.
- **Поля** (`input`), **выпадающие списки** «Повтор» и «Категория»
  (`select-content`; у категории цветная точка — её пастельный цвет; у
  «Повтора» только текст), **диалоги** (`dialog`) — без теней и рамок.
  Поле «Повтор» — на всю ширину под строкой «Дата / Время».
- **Окно выбора** (`dialog-scope`) для изменения и удаления дня серии:
  заголовок, затем кнопки-таблетки на всю ширину друг под другом,
  промежуток 8px:
  - **«Изменить повторяющееся дело»:** «Только это» (`button-secondary`),
    «Это и все следующие» / «Сегодня и далее» (`button-primary`), «Отмена»
    (`button-secondary`);
  - **«Удалить повторяющееся дело?»:** обе кнопки удаления красные —
    «Только это» и «Это и все следующие» / «Сегодня и далее»
    (`button-destructive`), «Отмена» (`button-secondary`).
- **Формы «Вход» и «Регистрация»** — те же поля (`input`), подписи
  (`label-sm`), ошибки и подсказки, что у формы дела; ошибки только после
  нажатия кнопки. «Неверный логин или пароль» — `field-error` под паролем,
  красная обводка у обоих полей. Логотипов, иллюстраций и аватаров нет.
- **Перетаскивание дела на день** (только невыполненные дела):
  - «Приподнятое» дело (`task-pill-lifted`) — компактная таблетка 200×44px
    над пальцем (на 24px выше, по центру, в пределах экрана): заливка
    `surface-high`, рамка 1.5px цвета категории, время (`on-surface-variant`)
    и название в одну строку с многоточием (`body-sm`), над днём — подпись
    «→ Чт, 19» (`task-pill-lifted-target`, розовая). Теней и наклона нет.
  - Место дела в списке — та же таблетка с прозрачностью 40%.
  - День под пальцем — розовое кольцо 2px с зазором 2px
    (`day-circle-drop-ring`) и кружок, увеличенный в 1.15 раза (переход
    120ms). Кольцо выбранного дня на это время скрыто, чтобы розовое
    кольцо было одно. Заливка и бейдж остаются по тепловой карте.
  - Прошедшие дни во время перетаскивания — прозрачность 40%, без кольца.
  - Стрелка ‹ / › под пальцем — то же розовое кольцо
    (`button-icon-drop-ring`); полоса показывает другую неделю.
  - Окно времени после броска — как окно выбора (`dialog-scope`):
    заголовок «Перенести на среду, 18 ноября», название дела вторичным
    текстом (не больше 2 строк), кнопки друг под другом: «Оставить 14:00»
    (`button-primary`), «Другое время», «Без времени», «Отмена»
    (`button-secondary`). «Другое время» показывает поле «Время» (`input`)
    и кнопки «Готово» (`button-primary`) и «Отмена»; ошибка — `field-error`
    под полем.
- **Импорт расписания.** Кнопка `button-import` — неяркая текстовая
  кнопка по центру под списком дня, как «Выйти»: без заливки, вторичный
  текст и иконка `CalendarPlus` 16px, при наведении текст `on-surface`.
  Импорт нужен редко, поэтому кнопка не спорит с «+ Добавить дело». Окно (`import-dialog`, как
  `dialog-scope`):
  - предпросмотр: заголовок «Импорт расписания», под ним вторичным текстом
    «56 занятий · 16 ноября – 15 февраля»; строки с числами
    (`import-stat` слева, `import-count` справа, промежуток 4px), только
    ненулевые; через 16px подпись «Предметы» (`label-sm`, вторичный цвет)
    и список «предмет — число» (`body-sm`, `on-surface`, длинное название
    переносится, число не сжимается); «В том числе: рубежный контроль — 2,
    экзамен — 1» и «Всё уже импортировано» — `field-hint`. Если содержимое
    выше ~45% экрана, прокручивается только оно, кнопки остаются видны;
  - кнопки друг под другом: «Импортировать N» (`button-primary`),
    «Отмена» (`button-secondary`); если добавлять нечего — только
    «Закрыть» (`button-secondary`);
  - ошибка файла: заголовок «Не удалось прочитать файл», причина
    вторичным текстом (не красным: это не ошибка поля), кнопки «Выбрать
    другой файл» (`button-primary`) и «Закрыть» (`button-secondary`).
  - Импортированные дела выглядят как обычные дела «Учёбы»; рубежный
    контроль и экзамен выделены только словами в начале названия — новых
    цветов и меток нет.
- **Состояния поля.** Ошибка (`input-error-ring` + `field-error`) появляется
  только после нажатия «Сохранить» и пропадает при первом изменении поля.
  Неактивное поле (`input-disabled`, в том числе триггер списка категорий) —
  тот же фон, приглушённый текст, прозрачность 60%. У выполненного дела
  неактивны название, дата, время и категория; под последним из них
  (категорией) — **одна общая** подсказка `field-hint`, без иконок и без
  красного. Заметка остаётся обычным активным полем. Счётчик «N / 120» —
  `field-hint` справа под полем названия, со 100 символов (не показывается,
  если поле неактивно).

## Do's and Don'ts

- ✅ Один акцентный цвет — розовый `primary`. Единственное исключение —
  красный `error`, и только для удаления и подсказок об ошибках.
- ✅ Тепловая карта — только розовая гамма `heat-*` и только по невыполненным
  делам.
- ✅ Выбранный день показывать кольцом, загруженность — заливкой.
- ✅ Категории различать пастельной рамкой **и** подписью, не только цветом.
- ✅ Проверять раскладку на ширине 360px и 430px: без горизонтальной
  прокрутки, бейджи соседних дней не касаются.
- ✅ Ошибки полей показывать только после попытки сохранить, а не при
  открытии формы.
- ✅ Длинные названия в списке обрезать до 2 строк с многоточием, а не
  растягивать таблетку; полный текст — в форме.
- ❌ Плавающих кнопок нет — дело добавляется только строкой «+ Добавить
  дело», расписание — кнопкой «Импорт расписания» внизу списка.
- ❌ Никаких теней (`box-shadow`, `drop-shadow`) — только заливки и тон.
  Это касается и «приподнятого» дела при перетаскивании: его отделяет
  заливка `surface-high`, а не тень.
- ❌ Никаких градиентов, размытий фона, «стекла».
- ❌ Розовый не используется для категорий; пастель категорий не используется
  для кнопок и тепловой карты.
- ❌ Нет светлой темы и переключателя тем.
- ❌ Не переносить из образцов аватары, поиск, уведомления, приоритеты,
  участников, теги и почасовую шкалу.
- ❌ Острые углы и тонкие серые разделители между делами — дела разделяет
  промежуток 8px.
