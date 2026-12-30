import { Link } from 'react-router'
import { defaultOption, pricePer100g, won, type Product } from '../../shared/catalog.ts'

export function ProductCard({ product, big = false }: { product: Product; big?: boolean }) {
  const option = defaultOption(product)
  const name = `${product.name} ${option.label}`

  return (
    <Link to={`/products/${product.id}`} className={`block ${big ? 'col-span-2 lg:col-span-1 lg:row-span-2' : ''}`}>
      <div className={`overflow-hidden bg-[#dfe6df] ${big ? 'h-[390px] lg:h-[756px]' : 'h-[169px] sm:h-[240px] lg:h-[292px]'}`}>
        <img src={product.image} alt={product.alt} className={`size-full object-cover saturate-[.88] ${big ? 'object-[38%_50%]' : ''}`} />
      </div>
      <div className={`mt-4 font-medium ${big ? 'lg:text-[22px]' : ''}`}>{name}</div>
      <div className="text-sm leading-normal text-sub">
        {product.origin}
        <br className="lg:hidden" />
        <span className="max-lg:hidden">, </span>
        {product.harvested} 수확
      </div>
      <div className={`mt-1 text-lg font-bold lg:text-xl ${big ? 'lg:text-[25px]' : ''}`}>
        {won(option.price)}
        <small className="block text-sm font-normal text-sub lg:ml-2 lg:inline">100g당 {won(pricePer100g(option))}</small>
      </div>
    </Link>
  )
}
