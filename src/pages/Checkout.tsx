import { ANONYMOUS, loadTossPayments } from '@tosspayments/tosspayments-sdk'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { won } from '../../shared/catalog.ts'
import { buildOrder } from '../../shared/order.ts'
import { useCart } from '../lib/cart.ts'
import { savePendingOrder } from '../lib/pendingOrder.ts'
import { loadPostcode, openPostcode } from '../lib/postcode.ts'

// http로 접속한 휴대전화에서도 동작하도록 randomUUID 대신 사용한다.
function createOrderId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return `order_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`
}

export function Checkout() {
  const [params] = useSearchParams()
  const { pathname, search } = useLocation()
  const cartItems = useCart((state) => state.items)
  const buy = params.get('buy')
  const items = buy ? [{ optionId: buy, quantity: Number(params.get('qty')) }] : cartItems
  const order = buildOrder(items)

  const [zipcode, setZipcode] = useState('')
  const [address, setAddress] = useState('')
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')

  useEffect(loadPostcode, [])

  if (!order.ok) {
    return (
      <section className="wrap max-w-[720px] py-16 text-center">
        <h1 className="page-title">주문할 상품이 없습니다</h1>
        {items.length > 0 && <p className="mt-3 text-sub">{order.message}</p>}
        <Link to="/products" className="btn mt-8">
          농산물 보기
        </Link>
      </section>
    )
  }

  const count = order.lines.reduce((sum, line) => sum + line.quantity, 0)

  async function pay(event: FormEvent) {
    event.preventDefault()
    if (!order.ok) return
    setPaying(true)
    setError('')
    try {
      const orderId = createOrderId()
      savePendingOrder(orderId, {
        items: order.lines.map((line) => ({ optionId: line.option.id, quantity: line.quantity })),
        source: buy ? 'direct' : 'cart',
        checkoutPath: pathname + search,
      })
      const toss = await loadTossPayments(import.meta.env.VITE_TOSS_CLIENT_KEY)
      await toss.payment({ customerKey: ANONYMOUS }).requestPayment({
        method: 'CARD',
        amount: { currency: 'KRW', value: order.amount },
        orderId,
        orderName: order.orderName,
        successUrl: `${location.origin}/payment/success`,
        failUrl: `${location.origin}/payment/fail`,
        card: { flowMode: 'DEFAULT' },
      })
    } catch (cause) {
      const code = (cause as { code?: string })?.code
      setError(code === 'USER_CANCEL' ? '결제를 취소했습니다.' : '결제창을 열지 못했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setPaying(false)
    }
  }

  return (
    <form onSubmit={pay} className="mx-auto max-w-[640px] pb-9">
      <section className="px-5 pb-6 pt-4">
        <div className="flex items-end justify-between">
          <h1 className="page-title">주문서</h1>
          {!buy && (
            <Link to="/cart" className="text-sm font-medium text-green underline">
              장바구니로
            </Link>
          )}
        </div>
        <ul className="mt-4">
          {order.lines.map(({ product, option, quantity, subtotal }) => (
            <li key={option.id} className="flex items-center gap-3.5 py-2.5">
              <img src={product.image} alt="" className="size-16 object-cover" />
              <div className="flex-1">
                <strong>
                  {product.name} {option.label}
                </strong>
                <div className="text-sm text-sub">{quantity}개</div>
              </div>
              <b>{won(subtotal)}</b>
            </li>
          ))}
        </ul>
      </section>

      <Section title="받는 곳">
        <p className="text-sm text-sub">시연용 사이트입니다. 실제 정보 대신 가짜 값을 입력해 주세요. 입력한 내용은 저장하지 않습니다.</p>
        <label className="mt-3 block">
          받는 분
          <input className="field" name="receiver" required maxLength={20} placeholder="이름" autoComplete="off" />
        </label>
        <label className="mt-3 block">
          휴대전화
          <input className="field" name="phone" type="tel" required pattern="01[0-9]-?[0-9]{3,4}-?[0-9]{4}" placeholder="010-0000-0000" autoComplete="off" />
        </label>
        <div className="mt-3 grid grid-cols-[1fr_112px] items-end gap-2">
          <label>
            우편번호
            <input className="field" required inputMode="numeric" value={zipcode} onChange={(e) => setZipcode(e.target.value)} />
          </label>
          <button
            type="button"
            className="btn btn-outline min-h-[50px] px-0 text-[15px]"
            onClick={() => {
              const opened = openPostcode((result) => {
                setZipcode(result.zonecode)
                setAddress(result.roadAddress || result.jibunAddress)
              })
              if (!opened) setError('주소 검색을 불러오지 못했습니다. 주소를 직접 입력해 주세요.')
            }}
          >
            주소 찾기
          </button>
        </div>
        <label className="mt-3 block">
          주소
          <input className="field" required value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
        <label className="mt-3 block">
          상세 주소
          <input className="field" placeholder="동, 호수" autoComplete="off" />
        </label>
      </Section>

      <Section title="결제 방법">
        <div className="rounded-box border-2 border-green bg-mist p-4">
          <b className="block">토스페이먼츠</b>
          <span className="text-sm text-sub">카드와 간편결제를 다음 화면에서 고릅니다.</span>
        </div>
      </Section>

      <Section title="결제 금액">
        <div className="flex justify-between">
          <span>상품 {count}개</span>
          <span>{won(order.amount)}</span>
        </div>
        <div className="mt-3 flex justify-between">
          <span>배송비</span>
          <span>무료</span>
        </div>
        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span>합계</span>
          <b className="text-[25px] text-green">{won(order.amount)}</b>
        </div>
      </Section>

      <div className="px-5">
        <p className="mb-3 text-center text-sm text-body">테스트 결제입니다. 실제로 청구되지 않습니다.</p>
        <p role="alert" className="mb-3 text-center text-sm font-bold text-[#a33a1f] empty:hidden">
          {error}
        </p>
        <button type="submit" className="btn w-full disabled:opacity-60" disabled={paying}>
          {paying ? '결제창을 여는 중' : `${won(order.amount)} 결제하기`}
        </button>
      </div>
    </form>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t-8 border-mist px-5 py-6">
      <h2 className="mb-3 text-[22px] text-green">{title}</h2>
      {children}
    </section>
  )
}
