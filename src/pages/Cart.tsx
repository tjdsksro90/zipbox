import { Link } from 'react-router'
import { findOption, pricePer100g, won } from '../../shared/catalog.ts'
import { Stepper } from '../components/Stepper.tsx'
import { useCart } from '../lib/cart.ts'

export function Cart() {
  const { items, setQuantity, remove } = useCart()
  const lines = items.map((item) => ({ ...findOption(item.optionId)!, quantity: item.quantity }))
  const total = lines.reduce((sum, line) => sum + line.option.price * line.quantity, 0)

  if (lines.length === 0) {
    return (
      <section className="wrap max-w-[720px] py-16 text-center">
        <h1 className="page-title">장바구니가 비어 있습니다</h1>
        <Link to="/products" className="btn mt-8">
          농산물 보기
        </Link>
      </section>
    )
  }

  return (
    <section className="wrap max-w-[720px] pb-20 pt-4">
      <h1 className="page-title">장바구니</h1>
      <ul className="mt-6 border-t border-line">
        {lines.map(({ product, option, quantity }) => (
          <li key={option.id} className="flex gap-4 border-b border-line py-5">
            <Link to={`/products/${product.id}`} className="shrink-0">
              <img src={product.image} alt={product.alt} className="size-24 object-cover" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-3">
                <strong>
                  {product.name} {option.label}
                </strong>
                <button type="button" className="shrink-0 text-sm text-sub underline" onClick={() => remove(option.id)}>
                  삭제
                </button>
              </div>
              <div className="text-sm text-sub">
                {product.origin}, {product.harvested} 수확
                <br />
                100g당 {won(pricePer100g(option))}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <Stepper label={`${product.name} ${option.label}`} value={quantity} onChange={(value) => setQuantity(option.id, value)} />
                <b>{won(option.price * quantity)}</b>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-baseline justify-between">
        <span>합계, 무료 배송</span>
        <b className="text-[25px] text-green">{won(total)}</b>
      </div>
      <Link to="/checkout" className="btn mt-6 w-full">
        주문하기
      </Link>
    </section>
  )
}
