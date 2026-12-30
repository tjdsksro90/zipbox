import { Logo } from './Logo.tsx'

export function Footer() {
  return (
    <footer className="py-10 text-sm text-body lg:py-16 lg:text-[15px]">
      <div className="wrap lg:flex lg:items-start lg:justify-between">
        <Logo className="mb-3.5 text-green" />
        <p className="lg:text-right">
          포트폴리오용 사이트입니다.
          <br className="max-lg:hidden" /> 결제는 테스트로만 진행되며 상품은 배송되지 않습니다.
        </p>
      </div>
    </footer>
  )
}
