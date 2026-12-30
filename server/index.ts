import { serve } from '@hono/node-server'
import { createApp } from './app.ts'

const app = createApp({ secretKey: process.env.TOSS_SECRET_KEY ?? '' })
const port = Number(process.env.PORT ?? 8787)

serve({ fetch: app.fetch, port, hostname: '127.0.0.1' }, () => {
  console.log(`API http://127.0.0.1:${port}`)
})
