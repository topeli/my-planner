// Демо-дела на текущую неделю — добавляются один раз при первом запуске.
import { addDays, startOfWeek, toISODate } from './dates.js'
import { makeId } from './tasks.js'

export function createDemoTasks(today) {
  const monday = startOfWeek(today)
  const day = (i) => toISODate(addDays(monday, i))
  const createdAt = new Date().toISOString()

  const demo = [
    [0, '09:00', 'Лекция по матанализу', 'study', '', true],
    [0, '18:00', 'Спортзал', 'sport', '', false],
    [1, '10:30', 'Лабораторная по физике', 'study', 'Взять распечатку методички', false],
    [1, '19:00', 'ДЗ по английскому', 'study', 'Упр. 4–7, стр. 52', false],
    [2, '12:00', 'Семинар по истории', 'study', '', false],
    [2, '15:00', 'Встреча с научным руководителем', 'meeting', 'Обсудить план курсовой', false],
    [2, null, 'Купить тетради', 'personal', '', false],
    [3, '16:00', 'Смена в кафе', 'work', '', false],
    [4, '11:00', 'Коллоквиум по матанализу', 'study', 'Повторить пределы и производные', false],
    [4, '14:00', 'Сдать отчёт по практике', 'work', '', false],
    [4, '19:30', 'Встреча с подругой', 'meeting', '', false],
    [4, null, 'Позвонить маме', 'personal', '', false],
    [4, null, 'Пробежка в парке', 'sport', '', false],
    [5, '12:00', 'Занятие по гитаре', 'hobby', 'Разобрать новый аккорд', false],
  ]

  return demo.map(([offset, time, title, category, note, done]) => ({
    id: makeId(),
    title,
    date: day(offset),
    time,
    category,
    note,
    done,
    createdAt,
  }))
}
