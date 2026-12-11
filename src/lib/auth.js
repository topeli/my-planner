// Mock-авторизация (PRD, разделы 3 и 6): аккаунты и сессия в localStorage
// через storage.js. Это не защита: пароль лишь не хранится открытым текстом
// (SHA-256 с солью), всё остальное видно в хранилище браузера.
import { sha256 } from './sha256.js'
import {
  clearSession,
  loadSession,
  loadUsers,
  moveLegacyDataTo,
  saveSession,
  saveUsers,
} from './storage.js'
import { makeId } from './tasks.js'

export const NAME_MAX = 40
export const LOGIN_RE = /^[a-z0-9]{3,20}$/i
export const PASSWORD_MIN = 4

const hashPassword = (salt, password) => sha256(`${salt}:${password}`)

// Встроенный демо-аккаунт demo / demo — всегда есть, в хранилище не пишется.
const DEMO_SALT = 'planner-demo'
export const DEMO_USER = {
  id: 'demo',
  login: 'demo',
  name: 'Демо',
  salt: DEMO_SALT,
  passwordHash: hashPassword(DEMO_SALT, 'demo'),
  createdAt: '2026-11-15T00:00:00.000Z',
}

function allUsers() {
  const stored = loadUsers().filter(
    (u) => u && typeof u.id === 'string' && typeof u.login === 'string' && u.id !== DEMO_USER.id,
  )
  return [DEMO_USER, ...stored]
}

const normLogin = (login) => login.trim().toLowerCase()

function findByLogin(login) {
  const l = normLogin(login)
  return allUsers().find((u) => u.login.toLowerCase() === l) ?? null
}

// Публичный вид пользователя — без соли и хэша.
const publicUser = (u) => ({ id: u.id, login: u.login, name: u.name })

function startSession(user) {
  // Данные старого пользователя "local" получает первый вошедший.
  moveLegacyDataTo(user.id)
  saveSession(user.id)
  return publicUser(user)
}

export function restoreSession() {
  const id = loadSession()
  if (!id) return null
  const user = allUsers().find((u) => u.id === id)
  if (!user) {
    clearSession()
    return null
  }
  return publicUser(user)
}

export function validateLogin({ login, password }) {
  const errors = {}
  if (!login.trim()) errors.login = 'Введите логин'
  if (!password) errors.password = 'Введите пароль'
  return errors
}

// Вход: пользователь или null («Неверный логин или пароль»).
export function signIn({ login, password }) {
  const user = findByLogin(login)
  if (!user || user.passwordHash !== hashPassword(user.salt, password)) return null
  return startSession(user)
}

export function validateRegistration({ name, login, password }) {
  const errors = {}
  const n = name.trim()
  if (!n) errors.name = 'Введите имя'
  else if (n.length > NAME_MAX) errors.name = `Имя не длиннее ${NAME_MAX} символов`
  const l = login.trim()
  if (!LOGIN_RE.test(l)) errors.login = 'Логин — от 3 до 20 латинских букв или цифр'
  else if (findByLogin(l)) errors.login = 'Такой логин уже занят'
  if (password.length < PASSWORD_MIN) errors.password = `Пароль не короче ${PASSWORD_MIN} символов`
  return errors
}

// Регистрация (после validateRegistration без ошибок) и сразу вход.
export function signUp({ name, login, password }) {
  const salt = makeId()
  const user = {
    id: makeId(),
    login: normLogin(login),
    name: name.trim(),
    salt,
    passwordHash: hashPassword(salt, password),
    createdAt: new Date().toISOString(),
  }
  saveUsers([...loadUsers(), user])
  return startSession(user)
}

export function signOut() {
  clearSession()
}
