import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Result } from '../components/Result.tsx'
import { lastCheckoutPath } from '../lib/pendingOrder.ts'

export function PaymentFail() {
  const [params] = useSearchParams()
  const [checkoutPath] = useState(lastCheckoutPath)
  // 주소의 message는 누구나 바꿀 수 있어 그대로 보여주지 않는다.
  const cancelled = params.get('code') === 'PAY_PROCESS_CANCELED'

  return (
    <Result
      title="결제하지 못했습니다"
      message={cancelled ? '결제를 취소했습니다.' : '결제가 승인되지 않았습니다. 결제 수단을 확인하고 다시 시도해 주세요.'}
    >
      <Link to={checkoutPath} className="btn">
        주문서로 돌아가기
      </Link>
    </Result>
  )
}
