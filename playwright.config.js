import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

if (existsSync('.env')) process.loadEnvFile('.env')

export default defineConfig({
  testDir: './smoke',
  use: {
    baseURL: process.env.SMOKE_BASE_URL ?? 'https://topeli.github.io/my-planner/',
    viewport: { width: 390, height: 844 },
  },
})
