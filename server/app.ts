import { Hono } from 'hono'
import { assertTestKey } from '../shared/keys.ts'
import { buildOrder, confirmSchema } from '../shared/order.ts'
import { confirmWithToss, type TossOptions } from './toss.ts'

export function createApp(options: TossOptions) {
  assertTestKey('TOSS_SECRET_KEY', options.secretKey, 'test_sk_')

  const app = new Hono().basePath('/api')

  app.post('/payments/confirm', async (c) => {
    c.header('Cache-Control', 'no-store')

    const parsed = confirmSchema.safeParse(await c.req.json().catch(() => null))
    if (!parsed.success) return c.json({ code: 'INVALID_REQUEST', message: '요청 형식이 올바르지 않습니다.' }, 400)

    const { paymentKey, orderId, amount, items } = parsed.data
    const order = buildOrder(items)
    if (!order.ok) return c.json({ code: 'INVALID_ORDER', message: order.message }, 400)
    if (order.amount !== amount) {
      return c.json({ code: 'AMOUNT_MISMATCH', message: '결제 금액이 상품 가격과 다릅니다. 다시 주문해 주세요.' }, 400)
    }

    const result = await confirmWithToss({ paymentKey, orderId, amount }, options)
    if (result.kind === 'approved') {
      return c.json({ status: 'DONE', orderId, amount, orderName: order.orderName }, 200)
    }
    if (result.kind === 'rejected') {
      return c.json({ code: 'PAYMENT_REJECTED', message: '결제가 승인되지 않았습니다. 다시 주문해 주세요.' }, 400)
    }
    return c.json({ code: 'PAYMENT_UNKNOWN', message: '결제 결과를 아직 확인하지 못했습니다.' }, 502)
  })

  return app
}
