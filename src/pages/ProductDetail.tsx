import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { defaultOption, findProduct, pricePer100g, won, type Product } from '../../shared/catalog.ts'
import { Stepper } from '../components/Stepper.tsx'
import { useCart } from '../lib/cart.ts'
import { NotFound } from './NotFound.tsx'

export function ProductDetail() {
  const product = findProduct(useParams().id ?? '')
  return product ? <Detail key={product.id} product={product} /> : <NotFound />
}

function Detail({ product }: { product: Product }) {
  const [optionId, setOptionId] = useState(defaultOption(product).id)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const add = useCart((state) => state.add)
  const navigate = useNavigate()
  const option = product.options.find((o) => o.id === optionId) ?? defaultOption(product)

  const facts = [
    ['산지', product.origin],
    ['수확', product.harvested],
    product.brix ? ['당도', `${product.brix}브릭스`] : ['선택 중량', option.label],
  ]

  return (
    <>
      <div className="lg:wrap lg:grid lg:grid-cols-2 lg:items-start lg:gap-16 lg:pb-20">
        <img src={product.image} alt={product.alt} className="h-[400px] w-full object-cover lg:sticky lg:top-6 lg:h-[640px]" />
        <div>
          <section className="px-5 pb-10 pt-7 lg:p-0">
            <h1 className="text-[34px] text-green">{product.name}</h1>
            <p className="mt-1.5 text-body">{product.summary}</p>
            <dl className="mt-6 grid grid-cols-3 border-y border-line py-4">
              {facts.map(([term, value]) => (
                <div key={term} className="border-line [&+&]:border-l [&+&]:pl-4">
                  <dt className="text-sm text-sub">{term}</dt>
                  <dd className="font-bold">{value}</dd>
                </div>
              ))}
            </dl>

            <fieldset className="mt-8">
              <legend className="font-bold">중량</legend>
              {product.options.map((o) => (
                <label
                  key={o.id}
                  className="mt-2.5 flex cursor-pointer items-center justify-between rounded-box border border-line px-4 py-2 has-checked:border-green has-checked:bg-mist has-checked:font-bold has-checked:ring-1 has-checked:ring-green has-focus-visible:outline-3 has-focus-visible:outline-focus"
                >
                  <input
                    type="radio"
                    name="weight"
                    className="sr-only"
                    checked={o.id === option.id}
                    onChange={() => {
                      setOptionId(o.id)
                      setAdded(false)
                    }}
                  />
                  <span>{o.label}</span>
                  <span className="text-right font-bold leading-snug">
                    {won(o.price)}
                    <small className="block text-sm font-normal text-sub">100g당 {won(pricePer100g(o))}</small>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="mt-7 flex items-center justify-between">
              <strong>수량</strong>
              <Stepper
                label={product.name}
                value={quantity}
                onChange={(value) => {
                  setQuantity(value)
                  setAdded(false)
                }}
              />
            </div>
          </section>

          <div className="sticky bottom-0 border-t border-line bg-white px-5 pb-6 pt-3.5 lg:static lg:mt-7 lg:border-0 lg:p-0">
            <div className="mb-3 flex items-baseline justify-between">
              <span>합계, 무료 배송</span>
              <b className="text-[23px]">{won(option.price * quantity)}</b>
            </div>
            <p role="status" className="text-sm text-green empty:hidden">
              {added && (
                <>
                  장바구니에 담았습니다.{' '}
                  <Link to="/cart" className="font-bold underline">
                    장바구니 보기
                  </Link>
                </>
              )}
            </p>
            <div className="mt-2 grid grid-cols-[1fr_1.5fr] gap-2.5">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  add(option.id, quantity)
                  setAdded(true)
                }}
              >
                담기
              </button>
              <button type="button" className="btn" onClick={() => navigate(`/checkout?buy=${option.id}&qty=${quantity}`)}>
                바로 구매
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="bg-mist py-12">
        <div className="wrap">
          <h2 className="text-[26px] text-green">받으면 이렇게 보관하세요</h2>
          <p className="mt-3 max-w-[640px] text-body">{product.storage}</p>
        </div>
      </section>
    </>
  )
}
