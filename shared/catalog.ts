// 상품 고정 데이터. 산지, 수확일, 가격, 당도는 예시다.
export const categories = [
  { id: 'fruit', name: '과일' },
  { id: 'vegetable', name: '채소' },
  { id: 'root', name: '뿌리채소' },
] as const

export type CategoryId = (typeof categories)[number]['id']

export interface ProductOption {
  id: string
  label: string
  grams: number
  price: number
}

export interface Product {
  id: string
  name: string
  category: CategoryId
  origin: string
  harvested: string
  brix?: number
  image: string
  alt: string
  summary: string
  storage: string
  options: ProductOption[]
  defaultOptionId: string
}

function option(productId: string, grams: number, price: number): ProductOption {
  const label = grams >= 1000 ? `${grams / 1000}kg` : `${grams}g`
  return { id: `${productId}-${label}`, label, grams, price }
}

export const products: Product[] = [
  {
    id: 'persimmon',
    name: '단감',
    category: 'fruit',
    origin: '경남 창원',
    harvested: '11월 2일',
    brix: 15,
    image: '/images/persimmon.jpg',
    alt: '바구니에 담긴 단감',
    summary: '아삭하고 단맛이 진한 단감입니다.',
    storage: '꼭지가 아래로 가게 두고 하나씩 감싸 냉장고에 넣어 두세요. 오래 아삭하게 드실 수 있습니다.',
    options: [option('persimmon', 3000, 16900), option('persimmon', 5000, 24900), option('persimmon', 10000, 45900)],
    defaultOptionId: 'persimmon-5kg',
  },
  {
    id: 'apple',
    name: '사과',
    category: 'fruit',
    origin: '충북 충주',
    harvested: '11월 8일',
    brix: 14.5,
    image: '/images/apple.jpg',
    alt: '종이 받침에 담긴 사과',
    summary: '단단하고 과즙이 많은 부사 품종입니다.',
    storage: '다른 과일과 따로 비닐에 담아 냉장고에 넣어 두세요. 사과에서 나오는 가스가 다른 과일을 빨리 익게 합니다.',
    options: [option('apple', 3000, 21900), option('apple', 5000, 32900), option('apple', 10000, 59900)],
    defaultOptionId: 'apple-5kg',
  },
  {
    id: 'grape',
    name: '청포도',
    category: 'fruit',
    origin: '경북 김천',
    harvested: '10월 12일',
    brix: 18,
    image: '/images/grape.jpg',
    alt: '망주머니에 담긴 청포도',
    summary: '껍질째 먹는 청포도입니다.',
    storage: '씻지 않은 채로 종이에 싸서 냉장고에 넣고, 먹기 직전에 씻어 주세요.',
    options: [option('grape', 1000, 16900), option('grape', 2000, 29900)],
    defaultOptionId: 'grape-2kg',
  },
  {
    id: 'carrot',
    name: '당근',
    category: 'root',
    origin: '제주 구좌',
    harvested: '12월 20일',
    image: '/images/carrot.jpg',
    alt: '흙을 씻어 낸 당근',
    summary: '단맛이 좋은 제주 겨울 당근입니다.',
    storage: '물기를 닦고 신문지에 싸서 냉장고 채소 칸에 세워 두세요.',
    options: [option('carrot', 3000, 11900), option('carrot', 5000, 17900)],
    defaultOptionId: 'carrot-3kg',
  },
  {
    id: 'potato',
    name: '감자',
    category: 'root',
    origin: '강원 평창',
    harvested: '9월 30일',
    image: '/images/potato.jpg',
    alt: '상자에 담긴 흙감자',
    summary: '포슬포슬해서 쪄 먹기 좋은 감자입니다.',
    storage: '햇빛이 들지 않고 바람이 통하는 곳에 두세요. 싹이 난 부분은 깊게 도려내고 드세요.',
    options: [option('potato', 3000, 9900), option('potato', 5000, 14900), option('potato', 10000, 26900)],
    defaultOptionId: 'potato-5kg',
  },
  {
    id: 'radish',
    name: '래디시',
    category: 'vegetable',
    origin: '경기 이천',
    harvested: '12월 27일',
    image: '/images/radish.jpg',
    alt: '바구니에 담긴 래디시',
    summary: '샐러드에 얇게 썰어 넣거나 소금만 찍어 드세요.',
    storage: '잎을 잘라 따로 보관하고, 뿌리는 밀폐 용기에 담아 냉장고에 넣어 두세요.',
    options: [option('radish', 500, 6900), option('radish', 1000, 12900)],
    defaultOptionId: 'radish-500g',
  },
]

export function findProduct(id: string) {
  return products.find((product) => product.id === id)
}

export function findOption(optionId: string) {
  for (const product of products) {
    const found = product.options.find((o) => o.id === optionId)
    if (found) return { product, option: found }
  }
  return undefined
}

export function defaultOption(product: Product) {
  return product.options.find((o) => o.id === product.defaultOptionId) ?? product.options[0]
}

export function pricePer100g({ price, grams }: ProductOption) {
  return Math.round((price * 100) / grams)
}

export function won(amount: number) {
  return `${amount.toLocaleString('ko-KR')}원`
}
