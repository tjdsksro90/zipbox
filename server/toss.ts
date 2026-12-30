export interface TossConfirmInput {
  paymentKey: string
  orderId: string
  amount: number
}

export type TossResult =
  | { kind: 'approved' }
  | { kind: 'rejected' }
  | { kind: 'unknown' }

export interface TossOptions {
  secretKey: string
  fetch?: typeof fetch
  timeoutMs?: number
}

// 4xx로 오더라도 승인 여부를 단정할 수 없는 오류 코드
const AMBIGUOUS_CODES = new Set([
  'ALREADY_PROCESSED_PAYMENT',
  'ALREADY_PROCESSING_REQUEST',
  'IDEMPOTENT_REQUEST_PROCESSING',
  'PROVIDER_ERROR',
])

export async function confirmWithToss(
  input: TossConfirmInput,
  { secretKey, fetch: request = fetch, timeoutMs = 30_000 }: TossOptions,
): Promise<TossResult> {
  let status: number
  let body: { status?: unknown; totalAmount?: unknown; orderId?: unknown; code?: unknown }
  try {
    const response = await request('https://api.tosspayments.com/v1/payments/confirm', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${btoa(`${secretKey}:`)}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `confirm-${input.orderId}`,
      },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(timeoutMs),
    })
    status = response.status
    body = (await response.json()) ?? {}
  } catch (error) {
    console.error('토스 승인 응답을 받지 못했습니다.', input.orderId, error instanceof Error ? error.name : error)
    return { kind: 'unknown' }
  }

  if (status >= 200 && status < 300) {
    if (body.status === 'DONE' && body.totalAmount === input.amount && body.orderId === input.orderId) {
      return { kind: 'approved' }
    }
    console.error('토스 승인 응답이 요청과 다릅니다.', input.orderId, body.status, body.totalAmount)
    return { kind: 'unknown' }
  }

  console.error('토스 승인 실패', input.orderId, status, body.code)
  const rejected =
    status >= 400 && status < 500 && status !== 409 && status !== 429 &&
    typeof body.code === 'string' && !AMBIGUOUS_CODES.has(body.code)
  return { kind: rejected ? 'rejected' : 'unknown' }
}
