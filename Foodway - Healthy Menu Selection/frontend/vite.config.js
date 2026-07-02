import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/Foodway-Healthy-Menu-Selection/', // 🔥 Thay 'Foodway-Project' bằng đúng tên kho code của bác
})

