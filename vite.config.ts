import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths, so the build works under any sub-path such as
  // https://<user>.github.io/AI-Governance/ (the app routes by #hash, so one index.html serves every view).
  base: './',
  plugins: [react(), tailwindcss()],
})
