import { Link } from 'react-router'
import { Result } from '../components/Result.tsx'

export function NotFound() {
  return (
    <Result title="페이지를 찾을 수 없습니다" message="주소가 바뀌었거나 없는 상품입니다.">
      <Link to="/products" className="btn">
        전체 상품 보기
      </Link>
    </Result>
  )
}
