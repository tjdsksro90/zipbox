import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { assertTestKey } from './shared/keys.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  if (mode !== 'test') {
    const env = loadEnv(mode, process.cwd())
    assertTestKey('VITE_TOSS_CLIENT_KEY', env.VITE_TOSS_CLIENT_KEY, 'test_ck_')
  }

  const proxy = { '/api': 'http://127.0.0.1:8787' }
  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  }
})
