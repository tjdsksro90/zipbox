import { Link, useSearchParams } from 'react-router'
import { categories, products } from '../../shared/catalog.ts'
import { ProductCard } from '../components/ProductCard.tsx'

export function Products() {
  const [params] = useSearchParams()
  const category = categories.find((c) => c.id === params.get('category'))
  const list = category ? products.filter((p) => p.category === category.id) : products
  const tabs = [{ id: undefined, name: '전체' }, ...categories]

  return (
    <section className="wrap pb-20 pt-6">
      <h1 className="page-title">{category?.name ?? '전체 상품'}</h1>
      <nav className="mt-5 flex flex-wrap gap-2" aria-label="분류 선택">
        {tabs.map((tab) => (
          <Link
            key={tab.name}
            to={tab.id ? `/products?category=${tab.id}` : '/products'}
            aria-current={tab.id === category?.id ? 'page' : undefined}
            className="rounded-box border border-line px-4 py-2 aria-[current]:border-green aria-[current]:bg-green aria-[current]:text-white"
          >
            {tab.name}
          </Link>
        ))}
      </nav>
      {list.length === 0 ? (
        <p className="mt-10 text-sub">이 분류에는 아직 상품이 없습니다.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-12">
          {list.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
