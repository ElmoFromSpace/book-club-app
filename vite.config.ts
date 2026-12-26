import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',   // find files next to index.html, so it works in the desktop app and in the website's subfolder
  server: {
    // The desktop window (Tauri) always looks at port 5173, so fail loudly if it's taken
    // instead of quietly moving to another one.
    port: 5173,
    strictPort: true,
    watch: { ignored: ['**/src-tauri/**'] },   // Rust's build files change constantly; don't reload for them
  },
})
