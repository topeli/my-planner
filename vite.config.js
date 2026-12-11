import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Заранее собираем зависимости shadcn/ui, чтобы Vite не пересобирал их
  // на ходу (иначе в браузере возможна ошибка «Invalid hook call» из-за двух копий React).
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'radix-ui',
      'lucide-react',
      'cn',
      'class-variance-authority',
    ],
  },
  // Один dev-сервер: всегда порт 5173 и доступ из локальной сети (телефон).
  // strictPort — если 5173 занят, сервер не уходит на другой порт, а
  // завершается с ошибкой (значит, где-то уже запущен другой сервер).
  server: {
    port: 5173,
    strictPort: true,
    host: true,
  },
})
