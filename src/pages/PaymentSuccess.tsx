import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { won } from '../../shared/catalog.ts'
import { Result } from '../components/Result.tsx'
import { recordCompletion, restoreReceipt } from '../lib/completion.ts'
import { confirmPayment, type ConfirmOutcome } from '../lib/confirm.ts'
import { loadPendingOrder } from '../lib/pendingOrder.ts'

export function PaymentSuccess() {
  const [params] = useSearchParams()
  const paymentKey = params.get('paymentKey') ?? ''
  const orderId = params.get('orderId') ?? ''
  const amount = Number(params.get('amount'))
  const [pending] = useState(() => loadPendingOrder(orderId))
  const [outcome, setOutcome] = useState<ConfirmOutcome | null>(() => restoreReceipt(pending, paymentKey, amount))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!pending) return
    const receipt = restoreReceipt(pending, paymentKey, amount)
    if (receipt) {
      // 이전에 장바구니 저장이 실패했다면 여기서 다시 시도한다.
      recordCompletion(orderId, paymentKey, receipt)
      return
    }
    let active = true
    confirmPayment({ paymentKey, orderId, amount, items: pending.items }).then((result) => {
      if (active) setOutcome(result)
      if (result.state === 'done') recordCompletion(orderId, paymentKey, result)
    })
    return () => {
      active = false
    }
  }, [pending, paymentKey, orderId, amount, attempt])

  if (!pending) {
    return (
      <Result title="주문 정보를 찾을 수 없습니다" message="결제를 시작한 창이 아니어서 승인을 요청하지 않았습니다. 다시 주문해 주세요.">
        <Link to="/cart" className="btn">
          장바구니로
        </Link>
      </Result>
    )
  }

  if (!outcome) return <Result title="결제를 확인하고 있습니다" message="창을 닫지 말고 잠시 기다려 주세요." />

  if (outcome.state === 'done') {
    return (
      <Result title="결제가 완료됐습니다" message={`${outcome.orderName}, ${won(outcome.amount)}`} note={`주문번호 ${orderId}. 테스트 결제라 실제로 청구되거나 배송되지 않습니다.`}>
        <Link to="/products" className="btn">
          계속 둘러보기
        </Link>
      </Result>
    )
  }

  if (outcome.state === 'failed') {
    return (
      <Result title="결제하지 못했습니다" message={outcome.message}>
        <Link to={pending.checkoutPath} className="btn">
          주문서로 돌아가기
        </Link>
      </Result>
    )
  }

  return (
    <Result title="결제 결과를 확인하고 있습니다" message="아직 결과를 알 수 없습니다. 새로 결제하지 말고 다시 확인해 주세요.">
      <button
        type="button"
        className="btn"
        onClick={() => {
          setOutcome(null)
          setAttempt(attempt + 1)
        }}
      >
        다시 확인
      </button>
    </Result>
  )
}
