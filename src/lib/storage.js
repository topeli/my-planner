// Единственная точка доступа к хранилищу (PRD, раздел 6; docs/data-model.md).
// Ключи:
//   planner:v1:users            — аккаунты mock-авторизации;
//   planner:v1:session          — id вошедшего пользователя;
//   planner:v1:<userId>:tasks   — дела пользователя;
//   planner:v1:<userId>:seeded  — демо-дела пользователю уже добавлены;
//   planner:v1:<userId>:icsDeleted — удалённые импортированные занятия (UID).
// До mock-авторизации был один пользователь "local" — его данные переносятся
// первому вошедшему (moveLegacyDataTo).

const VERSION = 'v1'
const LEGACY_USER_ID = 'local'

const globalKey = (name) => `planner:${VERSION}:${name}`
const userKey = (userId, name) => `planner:${VERSION}:${userId}:${name}`

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

function remove(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // Удаление недоступно, если браузер заблокировал хранилище.
  }
}

function readJSONArray(key) {
  try {
    const raw = read(key)
    const data = raw ? JSON.parse(raw) : []
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

// --- Дела пользователя ---

export function loadTasks(userId) {
  return readJSONArray(userKey(userId, 'tasks'))
}

export function saveTasks(userId, tasks) {
  return write(userKey(userId, 'tasks'), JSON.stringify(tasks))
}

export function isSeeded(userId) {
  return read(userKey(userId, 'seeded')) === '1'
}

export function markSeeded(userId) {
  write(userKey(userId, 'seeded'), '1')
}

// --- Аккаунты и сессия ---

export function loadUsers() {
  return readJSONArray(globalKey('users'))
}

export function saveUsers(users) {
  write(globalKey('users'), JSON.stringify(users))
}

export function loadSession() {
  return read(globalKey('session'))
}

export function saveSession(userId) {
  write(globalKey('session'), userId)
}

export function clearSession() {
  remove(globalKey('session'))
}

// --- Данные пользователя "local" (до mock-авторизации) ---

export function hasLegacyData() {
  return read(userKey(LEGACY_USER_ID, 'tasks')) !== null || read(userKey(LEGACY_USER_ID, 'seeded')) !== null
}

// Переносит дела "local" пользователю userId, если у него ещё нет своих
// данных; ключи "local" удаляются только после успешного копирования.
export function moveLegacyDataTo(userId) {
  if (!hasLegacyData()) return false
  if (read(userKey(userId, 'tasks')) !== null) return false
  const tasks = read(userKey(LEGACY_USER_ID, 'tasks'))
  const seeded = read(userKey(LEGACY_USER_ID, 'seeded'))
  if (tasks !== null) write(userKey(userId, 'tasks'), tasks)
  if (seeded !== null) write(userKey(userId, 'seeded'), seeded)
  if (tasks !== null && read(userKey(userId, 'tasks')) !== tasks) return false
  remove(userKey(LEGACY_USER_ID, 'tasks'))
  remove(userKey(LEGACY_USER_ID, 'seeded'))
  return true
}

// --- Импорт расписания (.ics) ---
// planner:v1:<userId>:icsDeleted — UID импортированных занятий, которые
// пользователь удалил: при повторном импорте они не возвращаются.

export function loadIcsDeleted(userId) {
  return readJSONArray(userKey(userId, 'icsDeleted')).filter((uid) => typeof uid === 'string')
}

export function saveIcsDeleted(userId, uids) {
  return write(userKey(userId, 'icsDeleted'), JSON.stringify(uids))
}
