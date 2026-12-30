import { describe, expect, it } from 'vitest'
import { findOption, pricePer100g } from './catalog.ts'
import { assertTestKey } from './keys.ts'
import { buildOrder } from './order.ts'

describe('buildOrder', () => {
  it('상품 가격으로 금액과 주문명을 계산한다', () => {
    const order = buildOrder([
      { optionId: 'apple-5kg', quantity: 2 },
      { optionId: 'carrot-3kg', quantity: 1 },
    ])
    expect(order).toMatchObject({ ok: true, amount: 32900 * 2 + 11900, orderName: '사과 5kg 외 1건' })
  })

  it('같은 옵션은 수량을 합친다', () => {
    const order = buildOrder([
      { optionId: 'apple-5kg', quantity: 40 },
      { optionId: 'apple-5kg', quantity: 59 },
    ])
    expect(order.ok && order.lines).toMatchObject([{ quantity: 99 }])
  })

  it.each([0, -1, 1.5, 100])('수량 %s은 거절한다', (quantity) => {
    expect(buildOrder([{ optionId: 'apple-5kg', quantity }]).ok).toBe(false)
  })

  it('합친 수량이 99를 넘으면 거절한다', () => {
    const half = { optionId: 'apple-5kg', quantity: 50 }
    expect(buildOrder([half, half]).ok).toBe(false)
  })

  it('없는 옵션과 빈 주문은 거절한다', () => {
    expect(buildOrder([{ optionId: 'apple-1t', quantity: 1 }]).ok).toBe(false)
    expect(buildOrder([]).ok).toBe(false)
  })
})

it('100g당 가격을 반올림한다', () => {
  expect(pricePer100g(findOption('apple-5kg')!.option)).toBe(658)
  expect(pricePer100g(findOption('carrot-3kg')!.option)).toBe(397)
})

describe('assertTestKey', () => {
  it('자리에 맞는 테스트 키만 허용한다', () => {
    expect(assertTestKey('KEY', 'test_ck_abc', 'test_ck_')).toBe('test_ck_abc')
    expect(assertTestKey('KEY', 'test_sk_abc', 'test_sk_')).toBe('test_sk_abc')
  })

  it('클라이언트 키와 시크릿 키가 바뀌면 거절한다', () => {
    expect(() => assertTestKey('KEY', 'test_sk_abc', 'test_ck_')).toThrow()
    expect(() => assertTestKey('KEY', 'test_ck_abc', 'test_sk_')).toThrow()
  })

  it.each(['live_ck_abc', 'test_gck_abc', 'test_ck_', '', undefined])('%s는 거절한다', (value) => {
    expect(() => assertTestKey('KEY', value, 'test_ck_')).toThrow()
  })
})
