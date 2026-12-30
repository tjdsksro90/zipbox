import type { OrderItem } from '../../shared/order.ts'

/** 결제창으로 이동하기 전에 저장하고, 성공 화면에서 승인 요청에 쓴다. */
export interface PendingOrder {
  items: OrderItem[]
  source: 'cart' | 'direct'
  checkoutPath: string
  /** 승인에 성공한 결과. 새로고침하면 승인을 다시 요청하지 않고 이 값을 보여준다. */
  receipt?: { paymentKey: string; orderName: string; amount: number }
}

const key = (orderId: string) => `zipbox-order-${orderId}`
const LAST_CHECKOUT = 'zipbox-checkout-path'

export function savePendingOrder(orderId: string, order: PendingOrder) {
  sessionStorage.setItem(key(orderId), JSON.stringify(order))
  sessionStorage.setItem(LAST_CHECKOUT, order.checkoutPath)
}

export function loadPendingOrder(orderId: string): PendingOrder | null {
  try {
    return JSON.parse(sessionStorage.getItem(key(orderId)) ?? 'null')
  } catch {
    return null
  }
}

export const lastCheckoutPath = () => sessionStorage.getItem(LAST_CHECKOUT) ?? '/cart'
