import { Link } from 'react-router'
import { defaultOption, findProduct, pricePer100g, won } from '../../shared/catalog.ts'
import { ProductCard } from '../components/ProductCard.tsx'

const featured = ['persimmon', 'apple', 'grape', 'carrot', 'potato'].map((id) => findProduct(id)!)
const sample = findProduct('apple')!
const radish = findProduct('radish')!

export function Home() {
  const radishOption = defaultOption(radish)
  const points = [
    { value: sample.origin, title: '어디서 자랐는지', text: '시·군 이름까지 산지를 표시합니다.' },
    { value: `${sample.harvested} 수확`, title: '언제 거뒀는지', text: '저장 상품도 수확한 날을 그대로 보여드립니다.' },
    { value: `100g당 ${won(pricePer100g(defaultOption(sample)))}`, title: '얼마인 셈인지', text: '중량이 달라도 바로 비교할 수 있습니다.' },
  ]

  return (
    <>
      <section className="relative h-[690px] bg-[#14281e] text-white lg:h-[800px]">
        <img src="/images/hero.jpg" alt="밭에서 갓 뽑은 래디시를 든 손" className="absolute inset-0 size-full object-cover object-[31%_50%] lg:object-[50%_62%]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,26,18,.62),transparent_22%,transparent_42%,rgba(10,26,18,.88)_78%)] lg:bg-[linear-gradient(180deg,rgba(10,26,18,.62),transparent_26%),linear-gradient(270deg,rgba(10,26,18,.72),rgba(10,26,18,.45)_40%,transparent_66%)]" />
        <div className="wrap relative h-full">
          <div className="absolute inset-x-5 bottom-8 lg:inset-x-auto lg:bottom-auto lg:left-[62%] lg:top-[268px]">
            <h1 className="text-[38px] lg:text-[clamp(40px,4vw,58px)]">
              밭에서 고른 그대로
              <br />집 앞 상자까지
            </h1>
            <p className="mb-6 mt-3 lg:mb-9 lg:mt-6 lg:text-lg">
              어디서 자랐고 언제 거뒀는지
              <br />
              확인하고 고르는 농산물 가게입니다.
            </p>
            <Link to="/products" className="btn btn-light w-full lg:w-auto">
              농산물 보기
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap py-[72px] lg:grid lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-[120px] lg:py-[140px]">
        <div className="lg:order-2">
          <h2 className="text-[32px] text-green lg:text-[44px]">
            집으로 오는
            <br />
            제철 한 상자
          </h2>
          <p className="mt-5 max-w-[500px] text-body lg:mt-7 lg:text-[17px]">
            zipbox의 zip은 우리말 ‘집’입니다. 산지에서 담은 상자가 집까지 온다는 뜻으로 지었습니다.
          </p>
          <p className="mt-5 max-w-[500px] text-body max-lg:hidden lg:text-[17px]">
            과일과 채소를 품목별로 골라 담고, 상자마다 산지와 수확일을 함께 적습니다.
          </p>
        </div>
        <img src="/images/crate.jpg" alt="상자에 나란히 담긴 과일" className="mt-9 h-[380px] w-full object-cover object-[50%_38%] lg:mt-0 lg:h-[600px]" />
      </section>

      <section className="bg-mist py-[60px] lg:py-28">
        <div className="wrap">
          <h2 className="text-[28px] text-green lg:text-[38px]">모든 상품에 적어 둡니다</h2>
          <ul className="mt-6 lg:mt-14 lg:grid lg:grid-cols-3">
            {points.map((point) => (
              <li key={point.title} className="border-t border-line py-5 lg:border-l lg:border-t-0 lg:px-10 lg:py-1 lg:first:border-0 lg:first:pl-0">
                <b className="block font-serif text-[25px] font-medium text-green lg:text-[34px]">{point.value}</b>
                <strong className="mt-6 block text-lg max-lg:hidden">{point.title}</strong>
                <span className="mt-1 block text-[15px] text-body lg:mt-2 lg:text-base">{point.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap py-[72px] lg:py-[136px]">
        <div className="flex items-end justify-between">
          <h2 className="text-[32px] text-green lg:text-[44px]">지금 담기 좋은 농산물</h2>
          <Link to="/products" className="border-b border-green font-medium text-green max-lg:hidden">
            전체 상품 보기
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 lg:mt-[52px] lg:grid-cols-[2fr_1fr_1fr] lg:gap-x-4 lg:gap-y-12">
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} big={index === 0} />
          ))}
        </div>
        <Link to="/products" className="btn btn-outline mt-10 w-full lg:hidden">
          전체 상품 보기
        </Link>
      </section>

      <section className="bg-green text-white lg:grid lg:h-[560px] lg:grid-cols-2">
        <img src={radish.image} alt={radish.alt} className="h-[300px] w-full object-cover lg:order-2 lg:h-[560px]" />
        <div className="self-center px-5 pb-[52px] pt-11 lg:px-[90px] lg:py-0">
          <h2 className="text-[30px] lg:text-[42px]">
            잎까지 싱싱한
            <br />
            래디시 한 바구니
          </h2>
          <p className="mt-4 text-[#d9e5dd] lg:mt-6 lg:text-[17px]">{radish.summary} 잎은 살짝 데쳐 무치면 좋습니다.</p>
          <dl className="mt-6 flex gap-8 lg:mt-8 lg:gap-11">
            {[
              ['산지', radish.origin],
              ['수확', radish.harvested],
              [radishOption.label, won(radishOption.price)],
              ['100g당', won(pricePer100g(radishOption))],
            ].map(([term, value]) => (
              <div key={term}>
                <dt className="text-sm text-[#b9cdc0]">{term}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <Link to="/products/radish" className="btn btn-light mt-8 w-full lg:w-auto">
            래디시 보기
          </Link>
        </div>
      </section>

      <section className="relative h-[440px] text-white lg:flex lg:h-[520px] lg:items-center">
        <img src="/images/field.jpg" alt="" className="absolute inset-0 size-full object-cover object-[62%_60%] lg:object-[50%_78%]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,30,19,.86),transparent_66%)] lg:bg-[linear-gradient(90deg,rgba(9,30,19,.78),rgba(9,30,19,.1)_62%)]" />
        <div className="wrap relative pt-11 lg:pt-0">
          <h2 className="text-[30px] lg:text-[46px]">
            누가 길렀는지 알면
            <br />
            고르기가 쉬워집니다
          </h2>
          <Link to="/products" className="mt-4 inline-block border-b border-white font-medium">
            전체 상품 보기
          </Link>
        </div>
      </section>
    </>
  )
}
