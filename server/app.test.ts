import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from './app.ts'

const body = {
  paymentKey: 'pay_123',
  orderId: 'order-123456',
  amount: 32900,
  items: [{ optionId: 'apple-5kg', quantity: 1 }],
}

const tossDone = { status: 'DONE', totalAmount: 32900, orderId: 'order-123456' }

function setup(respond: typeof fetch) {
  const request = vi.fn(respond)
  const app = createApp({ secretKey: 'test_sk_dummy', fetch: request, timeoutMs: 20 })
  const confirm = (payload: unknown = body) =>
    app.request('/api/payments/confirm', { method: 'POST', body: JSON.stringify(payload) })
  return { request, confirm }
}

const reply = (status: number, json: unknown) => async () => Response.json(json, { status })

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('POST /api/payments/confirm', () => {
  it('승인되면 DONE을 돌려주고 주문별 고정 Idempotency-Key를 보낸다', async () => {
    const { request, confirm } = setup(reply(200, tossDone))
    const response = await confirm()

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ status: 'DONE', orderName: '사과 5kg' })
    expect(request.mock.calls[0][1]?.headers).toMatchObject({ 'Idempotency-Key': 'confirm-order-123456' })
  })

  it('금액을 조작하면 토스를 호출하지 않고 거절한다', async () => {
    const { request, confirm } = setup(reply(200, tossDone))
    const response = await confirm({ ...body, amount: 100 })

    expect(response.status).toBe(400)
    expect(await response.json()).toMatchObject({ code: 'AMOUNT_MISMATCH' })
    expect(request).not.toHaveBeenCalled()
  })

  it('잘못된 요청은 토스를 호출하지 않는다', async () => {
    const { request, confirm } = setup(reply(200, tossDone))

    expect((await confirm(null)).status).toBe(400)
    expect((await confirm({ ...body, items: [{ optionId: 'apple-5kg', quantity: 0 }] })).status).toBe(400)
    expect(request).not.toHaveBeenCalled()
  })

  it('토스가 거절하면 원본 오류 없이 PAYMENT_REJECTED를 돌려준다', async () => {
    const { confirm } = setup(reply(403, { code: 'REJECT_CARD_PAYMENT', message: '한도 초과' }))
    const response = await confirm()

    expect(response.status).toBe(400)
    const json = await response.json()
    expect(json).toMatchObject({ code: 'PAYMENT_REJECTED' })
    expect(JSON.stringify(json)).not.toContain('한도 초과')
  })

  it('시간 초과는 실패가 아니라 결과 불명이다', async () => {
    const { confirm } = setup(
      (_url, init) =>
        new Promise((_resolve, rejectRequest) => {
          init?.signal?.addEventListener('abort', () => rejectRequest(init.signal!.reason))
        }),
    )
    const response = await confirm()

    expect(response.status).toBe(502)
    expect(await response.json()).toMatchObject({ code: 'PAYMENT_UNKNOWN' })
  })

  it.each([
    [500, { code: 'FAILED_INTERNAL_SYSTEM_PROCESSING' }],
    [400, { code: 'ALREADY_PROCESSED_PAYMENT' }],
    [409, { code: 'IDEMPOTENT_REQUEST_PROCESSING' }],
    [200, { ...tossDone, totalAmount: 1 }],
    [200, { ...tossDone, status: 'IN_PROGRESS' }],
  ])('%s %o 응답은 결과 불명이다', async (status, json) => {
    const { confirm } = setup(reply(status, json))
    expect((await confirm()).status).toBe(502)
  })
})

it('라이브 키로는 서버를 만들 수 없다', () => {
  expect(() => createApp({ secretKey: 'live_sk_abc' })).toThrow()
})
