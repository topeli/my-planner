// Разбор файла календаря .ics (RFC 5545) без внешних библиотек.
// Файл читается в браузере; здесь — только чистые функции над байтами.
// Поддерживается то, что нужно для расписания пар (docs/ics-import-plan.md):
// свёрнутые строки, экранирование, параметры свойств, VEVENT, даты в UTC
// (суффикс Z) и в московском времени, события на весь день.

export const MAX_ICS_BYTES = 2 * 1024 * 1024

// Ошибка файла целиком — message показывается пользователю как есть.
export class IcsError extends Error {
  constructor(message) {
    super(message)
    this.name = 'IcsError'
  }
}

// Москва — UTC+3 без перехода на летнее время.
const MSK_OFFSET_MIN = 3 * 60
const isMoscowTzid = (tzid) => /moscow|^msk$/i.test(tzid)

// Склейка свёрнутых строк по байтам (до декодирования): перевод строки
// (CRLF или LF), за которым пробел или табуляция, удаляется вместе с ним.
// Так разрыв посреди многобайтовой буквы UTF-8 тоже склеивается правильно.
function unfoldBytes(bytes) {
  const out = new Uint8Array(bytes.length)
  let n = 0
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i]
    if (b === 13 && bytes[i + 1] === 10 && (bytes[i + 2] === 32 || bytes[i + 2] === 9)) {
      i += 2
      continue
    }
    if (b === 10 && (bytes[i + 1] === 32 || bytes[i + 1] === 9)) {
      i += 1
      continue
    }
    out[n++] = b
  }
  return out.subarray(0, n)
}

function decodeUtf8(bytes) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new IcsError('Не удалось прочитать текст файла: нужна кодировка UTF-8.')
  }
}

// Строка свойства: ИМЯ;ПАРАМ=знач;ПАРАМ="зн:ач":ЗНАЧЕНИЕ.
// Двоеточие внутри кавычек параметра значение не начинает.
function parseLine(line) {
  let inQuotes = false
  let colon = -1
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') inQuotes = !inQuotes
    else if (ch === ':' && !inQuotes) {
      colon = i
      break
    }
  }
  if (colon <= 0) return null
  const head = line.slice(0, colon)
  const value = line.slice(colon + 1)
  const parts = []
  let cur = ''
  inQuotes = false
  for (const ch of head) {
    if (ch === '"') inQuotes = !inQuotes
    if (ch === ';' && !inQuotes) {
      parts.push(cur)
      cur = ''
    } else cur += ch
  }
  parts.push(cur)
  const name = parts[0].trim().toUpperCase()
  if (!/^[A-Z0-9-]+$/.test(name)) return null
  const params = {}
  for (const p of parts.slice(1)) {
    const eq = p.indexOf('=')
    if (eq <= 0) continue
    params[p.slice(0, eq).trim().toUpperCase()] = p.slice(eq + 1).trim().replace(/^"|"$/g, '')
  }
  return { name, params, value }
}

// Снятие экранирования текста: \\ \; \, \n \N.
export function unescapeText(value) {
  return value.replace(/\\([\\;,nN])/g, (_, c) => (c === 'n' || c === 'N' ? '\n' : c))
}

const pad = (n) => String(n).padStart(2, '0')

// Дата и время → { date: "YYYY-MM-DD", time: "HH:MM" | null } в московском
// времени, или { error } с причиной.
function parseDateTime(prop) {
  const v = prop.value.trim()
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?$/.exec(v)
  if (!m) return { error: 'date' }
  const [, y, mo, d, hh, mi, ss, z] = m
  const ms = Date.UTC(+y, +mo - 1, +d, +(hh ?? 0), +(mi ?? 0), +(ss ?? 0))
  const check = new Date(ms)
  if (
    check.getUTCFullYear() !== +y ||
    check.getUTCMonth() !== +mo - 1 ||
    check.getUTCDate() !== +d ||
    (hh !== undefined && (+hh > 23 || +mi > 59 || +ss > 60))
  ) {
    return { error: 'date' }
  }
  // Событие на весь день — без времени.
  if (hh === undefined) return { date: `${y}-${mo}-${d}`, time: null }

  let local = check
  if (z) {
    local = new Date(ms + MSK_OFFSET_MIN * 60000)
  } else if (prop.params.TZID && !isMoscowTzid(prop.params.TZID)) {
    // Другой часовой пояс: без таблицы зон время не перевести.
    return { error: 'tz' }
  }
  return {
    date: `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}`,
    time: `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}`,
  }
}

// Событие из свойств VEVENT → занятие или причина пропуска.
function toEvent(props) {
  const first = (name) => props.find((p) => p.name === name)
  const text = (name) => {
    const p = first(name)
    return p ? unescapeText(p.value).trim() : ''
  }
  const status = text('STATUS').toUpperCase()
  if (status === 'CANCELLED') return { skip: 'cancelled' }
  if (first('RRULE') || first('RDATE')) return { skip: 'recurring' }

  const uid = first('UID')?.value.trim() ?? ''
  const summary = text('SUMMARY')
  const startProp = first('DTSTART')
  if (!uid || !summary || !startProp) return { skip: 'invalid' }
  const start = parseDateTime(startProp)
  if (start.error) return { skip: 'invalid' }
  const endProp = first('DTEND')
  const end = endProp ? parseDateTime(endProp) : null

  return {
    event: {
      uid,
      summary,
      description: text('DESCRIPTION'),
      location: text('LOCATION'),
      url: first('URL')?.value.trim() ?? '',
      start,
      end: end && !end.error ? end : null,
      stamp: first('DTSTAMP')?.value.trim() ?? '',
    },
  }
}

// Главная функция: байты файла → { events, skipped }.
// skipped: { invalid, cancelled, recurring } — число пропущенных событий.
// Ошибки файла целиком бросаются как IcsError.
export function parseIcs(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
  if (bytes.length === 0) throw new IcsError('Файл пустой.')
  if (bytes.length > MAX_ICS_BYTES) throw new IcsError('Файл слишком большой: больше 2 МБ. Это не похоже на расписание.')

  const text = decodeUtf8(unfoldBytes(bytes))
  const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim() !== '')
  if (lines.length === 0) throw new IcsError('Файл пустой.')
  if (lines[0].trim().toUpperCase() !== 'BEGIN:VCALENDAR') {
    throw new IcsError('Это не файл календаря (.ics): он должен начинаться со строки BEGIN:VCALENDAR.')
  }

  const stack = []
  const raw = []
  let props = null
  let closed = false
  for (const line of lines) {
    if (closed) break
    const prop = parseLine(line)
    if (!prop) {
      // Битая строка внутри события делает событие ошибочным, вне — пропускается.
      if (props) props.push({ name: '!BROKEN', params: {}, value: line })
      continue
    }
    if (prop.name === 'BEGIN') {
      const comp = prop.value.trim().toUpperCase()
      stack.push(comp)
      if (comp === 'VEVENT' && stack.length === 2) props = []
      continue
    }
    if (prop.name === 'END') {
      const comp = prop.value.trim().toUpperCase()
      if (stack[stack.length - 1] !== comp) {
        throw new IcsError(`Файл повреждён: блок ${stack[stack.length - 1] ?? '—'} закрыт строкой END:${comp}.`)
      }
      stack.pop()
      if (comp === 'VEVENT' && props) {
        raw.push(props)
        props = null
      }
      if (stack.length === 0) closed = true
      continue
    }
    // Свойства вложенных блоков (например, VALARM) не нужны.
    if (props && stack[stack.length - 1] === 'VEVENT') props.push(prop)
  }
  if (!closed) throw new IcsError('Файл обрывается: нет строки END:VCALENDAR. Скачайте расписание заново.')
  if (raw.length === 0) throw new IcsError('В файле нет занятий (событий VEVENT).')

  const skipped = { invalid: 0, cancelled: 0, recurring: 0 }
  const byUid = new Map()
  for (const p of raw) {
    if (p.some((x) => x.name === '!BROKEN')) {
      skipped.invalid++
      continue
    }
    const r = toEvent(p)
    if (r.skip) {
      skipped[r.skip]++
      continue
    }
    // Повтор UID: остаётся запись с более поздним DTSTAMP (при равенстве — последняя).
    const prev = byUid.get(r.event.uid)
    if (!prev || r.event.stamp >= prev.stamp) byUid.set(r.event.uid, r.event)
  }
  return { events: [...byUid.values()], skipped }
}
