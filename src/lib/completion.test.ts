import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCart } from './cart.ts'
import { recordCompletion, restoreReceipt } from './completion.ts'
import { loadPendingOrder, savePendingOrder } from './pendingOrder.ts'

const storage = vi.hoisted(() => {
  const failing = new Set<string>()
  const fake = () => {
    const data = new Map<string, string>()
    return {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (failing.has(key)) throw new Error('QuotaExceededError')
        data.set(key, value)
      },
      removeItem: (key: string) => void data.delete(key),
      clear: () => data.clear(),
    }
  }
  const local = fake()
  const session = fake()
  Object.assign(globalThis, { window: { localStorage: local }, localStorage: local, sessionStorage: session })
  return { local, session, failing }
})

const orderId = 'order_1'
const items = [{ optionId: 'apple-5kg', quantity: 1 }]
const done = { state: 'done', orderName: '사과 5kg', amount: 32900 } as const
const quantity = () => useCart.getState().items[0]?.quantity
const savedCart = () => JSON.parse(storage.local.getItem('zipbox-cart')!).state

beforeEach(() => {
  storage.failing.clear()
  storage.local.clear()
  storage.session.clear()
  useCart.setState({ items: [{ optionId: 'apple-5kg', quantity: 3 }], paidOrders: [] })
  savePendingOrder(orderId, { items, source: 'cart', checkoutPath: '/checkout' })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('recordCompletion', () => {
  it('여러 번 호출해도 결제한 수량을 한 번만 뺀다', () => {
    recordCompletion(orderId, 'pay_1', done)
    recordCompletion(orderId, 'pay_1', done)

    expect(quantity()).toBe(2)
    expect(savedCart()).toMatchObject({ items: [{ quantity: 2 }], paidOrders: [orderId] })
  })

  it('결과 저장에 실패해도 오류를 던지지 않고 중복 차감도 없다', () => {
    storage.failing.add(`zipbox-order-${orderId}`)

    expect(() => recordCompletion(orderId, 'pay_1', done)).not.toThrow()
    recordCompletion(orderId, 'pay_1', done)
    expect(quantity()).toBe(2)
  })

  it('장바구니 저장에 실패하면 새로 읽었을 때 한 번만 다시 뺀다', async () => {
    storage.failing.add('zipbox-cart')
    expect(() => recordCompletion(orderId, 'pay_1', done)).not.toThrow()

    // 새로고침: 저장에 성공했던 값(차감 전)을 다시 읽는다.
    storage.failing.clear()
    await useCart.persist.rehydrate()
    expect(quantity()).toBe(3)

    recordCompletion(orderId, 'pay_1', done)
    expect(quantity()).toBe(2)
  })

  it('바로 구매는 장바구니를 바꾸지 않는다', () => {
    savePendingOrder(orderId, { items, source: 'direct', checkoutPath: '/checkout' })
    recordCompletion(orderId, 'pay_1', done)
    expect(quantity()).toBe(3)
  })
})

describe('restoreReceipt', () => {
  it('저장한 성공 결과를 승인 요청 없이 되살린다', () => {
    recordCompletion(orderId, 'pay_1', done)
    expect(restoreReceipt(loadPendingOrder(orderId), 'pay_1', 32900)).toEqual(done)
  })

  it('결제키나 금액이 다르거나 성공 기록이 없으면 되살리지 않는다', () => {
    expect(restoreReceipt(loadPendingOrder(orderId), 'pay_1', 32900)).toBeNull()
    recordCompletion(orderId, 'pay_1', done)
    expect(restoreReceipt(loadPendingOrder(orderId), 'pay_2', 32900)).toBeNull()
    expect(restoreReceipt(loadPendingOrder(orderId), 'pay_1', 100)).toBeNull()
  })
})
