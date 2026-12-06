/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite es la herramienta que arma y sirve la página web.
// Los "plugins" le enseñan a entender React y Tailwind.
export default defineConfig({
  // Rutas relativas: el juego funciona publicado en cualquier carpeta (GitHub Pages, Netlify…).
  base: './',
  plugins: [react(), tailwindcss()],
  test: {
    // Los tests corren en Node (sin navegador): no necesitan pantalla.
    environment: 'node',
  },
})
