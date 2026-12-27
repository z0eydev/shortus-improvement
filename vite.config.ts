import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 상대 경로로 빌드해 어느 정적 호스팅 경로에서도 열리게 한다.
export default defineConfig({ base: './', plugins: [react()] })
