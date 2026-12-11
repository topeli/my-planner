// Фиксированный список категорий (PRD, раздел 4).
// Цвета — пастель из DESIGN.md (category-*): рамка таблетки дела и цвет
// подписи на тёмном фоне, контраст на surface ≥ 9:1, не розовые.

export const CATEGORIES = [
  { id: 'work', label: 'Работа', color: '#d9d4e0' }, // светлый серо-лавандовый
  { id: 'study', label: 'Учёба', color: '#9fc3ff' }, // голубой
  { id: 'meeting', label: 'Встреча', color: '#8ee3d2' }, // мятно-бирюзовый
  { id: 'personal', label: 'Личное', color: '#c8b6ff' }, // лавандовый
  { id: 'sport', label: 'Спорт', color: '#d5ef8c' }, // лайм
  { id: 'hobby', label: 'Увлечения', color: '#ffcf8f' }, // персиковый
]

export const DEFAULT_CATEGORY = 'study'

// Категория для неизвестных значений (PRD, раздел 6).
export const FALLBACK_CATEGORY = 'personal'

// Старые id категорий → новые.
const LEGACY_CATEGORY_MAP = {
  homework: 'study',
  other: 'personal',
}

const KNOWN_IDS = new Set(CATEGORIES.map((c) => c.id))

// Приводит любое значение категории к одному из текущих id.
export function normalizeCategory(id) {
  if (KNOWN_IDS.has(id)) return id
  if (Object.hasOwn(LEGACY_CATEGORY_MAP, id)) return LEGACY_CATEGORY_MAP[id]
  return FALLBACK_CATEGORY
}

export function getCategory(id) {
  const normalized = normalizeCategory(id)
  return CATEGORIES.find((c) => c.id === normalized)
}
