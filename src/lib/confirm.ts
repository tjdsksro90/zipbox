import type { ConfirmRequest } from '../../shared/order.ts'

export type ConfirmOutcome =
  | { state: 'done'; orderName: string; amount: number }
  | { state: 'failed'; message: string }
  | { state: 'unknown' }

async function send(request: ConfirmRequest): Promise<ConfirmOutcome> {
  try {
    const response = await fetch('/api/payments/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
    const body = await response.json()
    if (response.ok && body.status === 'DONE') return { state: 'done', orderName: body.orderName, amount: body.amount }
    if (response.status === 400 && typeof body.code === 'string') return { state: 'failed', message: body.message }
  } catch {
    // 연결이 끊기거나 응답을 읽지 못하면 승인됐을 수도 있다.
  }
  return { state: 'unknown' }
}

const requests = new Map<string, Promise<ConfirmOutcome>>()

/** 같은 주문의 승인 요청은 한 번만 보낸다. 결과가 불명확하면 다시 보낼 수 있다. */
export function confirmPayment(request: ConfirmRequest) {
  let pending = requests.get(request.orderId)
  if (!pending) {
    pending = send(request).then((outcome) => {
      if (outcome.state === 'unknown') requests.delete(request.orderId)
      return outcome
    })
    requests.set(request.orderId, pending)
  }
  return pending
}
