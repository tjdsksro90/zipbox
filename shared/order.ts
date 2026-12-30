import { z } from 'zod'
import { findOption, type Product, type ProductOption } from './catalog.ts'

export const MAX_QUANTITY = 99
export const MAX_LINES = 20

export const itemSchema = z.object({
  optionId: z.string().min(1).max(64),
  quantity: z.number().int().min(1).max(MAX_QUANTITY),
})

export const itemsSchema = z.array(itemSchema).min(1).max(MAX_LINES)

export const confirmSchema = z.object({
  paymentKey: z.string().min(1).max(200),
  orderId: z.string().regex(/^[A-Za-z0-9_-]{6,64}$/),
  amount: z.number().int().positive(),
  items: itemsSchema,
})

export type OrderItem = z.infer<typeof itemSchema>
export type ConfirmRequest = z.infer<typeof confirmSchema>

export interface OrderLine {
  product: Product
  option: ProductOption
  quantity: number
  subtotal: number
}

export type OrderResult =
  | { ok: true; lines: OrderLine[]; amount: number; orderName: string }
  | { ok: false; message: string }

/** 입력을 검증하고 상품 데이터의 가격으로 금액을 계산한다. */
export function buildOrder(input: unknown): OrderResult {
  const parsed = itemsSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: '주문 품목이나 수량이 올바르지 않습니다.' }

  const quantities = new Map<string, number>()
  for (const { optionId, quantity } of parsed.data) {
    quantities.set(optionId, (quantities.get(optionId) ?? 0) + quantity)
  }

  const lines: OrderLine[] = []
  for (const [optionId, quantity] of quantities) {
    const found = findOption(optionId)
    if (!found) return { ok: false, message: '판매하지 않는 상품이 있습니다.' }
    if (quantity > MAX_QUANTITY) return { ok: false, message: `한 상품은 ${MAX_QUANTITY}개까지 주문할 수 있습니다.` }
    lines.push({ ...found, quantity, subtotal: found.option.price * quantity })
  }

  const [first] = lines
  const firstName = `${first.product.name} ${first.option.label}`
  return {
    ok: true,
    lines,
    amount: lines.reduce((sum, line) => sum + line.subtotal, 0),
    orderName: lines.length > 1 ? `${firstName} 외 ${lines.length - 1}건` : firstName,
  }
}
