import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { openDemoPlanner } from './planner-actions.js'

const schedule = fileURLToPath(new URL('../docs/sample-schedule.ics', import.meta.url))
const brokenSchedule = fileURLToPath(new URL('../docs/sample-broken.ics', import.meta.url))
const mondayLesson = 'Базы данных · семинар'
const tuesdayLesson = 'Основы дизайна интерфейсов · лекция'

test.use({ timezoneId: 'UTC' })

test.beforeEach(async ({ page }) => {
  // Даты в учебном .ics фиксированы. Проверка должна работать и после конца семестра.
  await page.clock.setFixedTime(new Date('2026-11-16T12:00:00Z'))
  await openDemoPlanner(page)
})

async function selectSchedule(page, file) {
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Импорт расписания', exact: true }).click()
  await (await chooser).setFiles(file)
}

async function importSchedule(page) {
  await selectSchedule(page, schedule)
  await page.getByRole('alertdialog', { name: 'Импорт расписания' })
    .getByRole('button', { name: /^Импортировать \d+$/ }).click()
}

test('импорт добавляет занятия в нужные дни и сохраняет время', async ({ page }) => {
  await importSchedule(page)

  await expect(page.getByRole('button', { name: /11:10 Базы данных · семинар/ })).toBeVisible()
  await expect(page.getByText(tuesdayLesson, { exact: true })).toHaveCount(0)

  await page.getByRole('button', { name: /^Вторник, 17 ноября/ }).click()
  await expect(page.getByRole('button', { name: /13:00 Основы дизайна интерфейсов · лекция/ })).toBeVisible()
  await expect(page.getByText(mondayLesson, { exact: true })).toHaveCount(0)
})

test('повторный импорт того же расписания не создаёт дубликаты', async ({ page }) => {
  await importSchedule(page)
  const lesson = page.getByText(mondayLesson, { exact: true })
  await expect(lesson).toHaveCount(1)
  const tasks = page.getByRole('checkbox')
  const count = await tasks.count()

  await selectSchedule(page, schedule)
  const preview = page.getByRole('alertdialog', { name: 'Импорт расписания' })
  await expect(preview.getByText('Всё уже импортировано.')).toBeVisible()
  await expect(preview.getByRole('button', { name: /^Импортировать \d+$/ })).toHaveCount(0)
  await preview.getByRole('button', { name: 'Закрыть', exact: true }).click()

  await expect(tasks).toHaveCount(count)
  await expect(lesson).toHaveCount(1)
})

test('повреждённый .ics показывает ошибку и оставляет прежние дела', async ({ page }) => {
  const tasks = page.getByRole('checkbox')
  const labels = await tasks.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')))
  expect(labels.length).toBeGreaterThan(0)

  await selectSchedule(page, brokenSchedule)
  const error = page.getByRole('alertdialog', { name: 'Не удалось прочитать файл' })
  await expect(error.getByText(/Файл обрывается: нет строки END:VCALENDAR/)).toBeVisible()
  await error.getByRole('button', { name: 'Закрыть', exact: true }).click()
  await page.reload()

  await expect(tasks).toHaveCount(labels.length)
  expect(await tasks.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')))).toEqual(labels)
})
