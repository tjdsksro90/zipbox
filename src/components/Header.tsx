import { useState } from 'react'
import { Link } from 'react-router'
import { categories } from '../../shared/catalog.ts'
import { useCartCount } from '../lib/cart.ts'
import { Logo } from './Logo.tsx'

const links = [
  ...categories.map((c) => ({ to: `/products?category=${c.id}`, label: c.name })),
  { to: '/products', label: '전체 상품' },
]

export function Header({ overlay }: { overlay: boolean }) {
  const [open, setOpen] = useState(false)
  const count = useCartCount()

  return (
    <header className={overlay ? 'absolute inset-x-0 top-0 z-10 text-white' : 'text-green'}>
      <div className="wrap flex h-16 items-center lg:h-24">
        <Logo />
        <nav className="ml-[92px] hidden gap-11 font-medium lg:flex" aria-label="상품 분류">
          {links.map((link) => (
            <Link key={link.to} to={link.to}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex gap-5 text-[15px] font-medium">
          <Link to="/cart">장바구니 {count}</Link>
          <button type="button" className="lg:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            {open ? '닫기' : '메뉴'}
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu" className="border-y border-line bg-white text-green lg:hidden" aria-label="상품 분류">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="block px-5 py-3 font-medium" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
