import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Dopo il build le risorse usano percorsi relativi (dist/index.html fa riferimento a ./assets/..., può essere messo in qualsiasi sottodirectory/aperto direttamente)
  base: './',
  plugins: [react()],
  server: { host: true, port: 5173 },
})
