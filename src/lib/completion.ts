import { useCart } from './cart.ts'
import type { ConfirmOutcome } from './confirm.ts'
import { loadPendingOrder, savePendingOrder, type PendingOrder } from './pendingOrder.ts'

type Done = Extract<ConfirmOutcome, { state: 'done' }>

export function restoreReceipt(pending: PendingOrder | null, paymentKey: string, amount: number): Done | null {
  const receipt = pending?.receipt
  if (!receipt || receipt.paymentKey !== paymentKey || receipt.amount !== amount) return null
  return { state: 'done', orderName: receipt.orderName, amount: receipt.amount }
}

// 저장 공간 부족 같은 오류가 결제 결과 표시를 막지 않게 한다.
function attempt(task: () => void) {
  try {
    task()
  } catch (error) {
    console.error('결제 후 저장에 실패했습니다.', error)
  }
}

/** 승인된 주문의 결과를 저장하고 장바구니를 정리한다. 여러 번 호출해도 한 번만 뺀다. */
export function recordCompletion(orderId: string, paymentKey: string, { orderName, amount }: Done) {
  const pending = loadPendingOrder(orderId)
  if (!pending) return
  attempt(() => savePendingOrder(orderId, { ...pending, receipt: { paymentKey, orderName, amount } }))
  if (pending.source === 'cart') attempt(() => useCart.getState().subtractPaid(orderId, pending.items))
}
