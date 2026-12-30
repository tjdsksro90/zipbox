import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { findOption } from '../../shared/catalog.ts'
import { MAX_QUANTITY, type OrderItem } from '../../shared/order.ts'

interface CartState {
  items: OrderItem[]
  /** 장바구니에서 이미 뺀 주문번호 */
  paidOrders: string[]
  add: (optionId: string, quantity: number) => void
  setQuantity: (optionId: string, quantity: number) => void
  remove: (optionId: string) => void
  /** 결제한 수량만큼 뺀다. 같은 주문은 한 번만 반영한다. */
  subtractPaid: (orderId: string, paid: OrderItem[]) => void
}

const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, quantity))

// 저장된 값이 손상됐거나 판매가 끝난 옵션이면 버린다.
function sanitize(items: unknown): OrderItem[] {
  if (!Array.isArray(items)) return []
  return items.filter(
    (item): item is OrderItem =>
      typeof item?.optionId === 'string' &&
      findOption(item.optionId) !== undefined &&
      Number.isInteger(item.quantity) &&
      item.quantity >= 1 &&
      item.quantity <= MAX_QUANTITY,
  )
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      paidOrders: [],
      add: (optionId, quantity) =>
        set(({ items }) => {
          const existing = items.find((item) => item.optionId === optionId)
          if (!existing) return { items: [...items, { optionId, quantity: clamp(quantity) }] }
          return {
            items: items.map((item) =>
              item === existing ? { optionId, quantity: clamp(item.quantity + quantity) } : item,
            ),
          }
        }),
      setQuantity: (optionId, quantity) =>
        set(({ items }) => ({
          items: items.map((item) => (item.optionId === optionId ? { optionId, quantity: clamp(quantity) } : item)),
        })),
      remove: (optionId) => set(({ items }) => ({ items: items.filter((item) => item.optionId !== optionId) })),
      subtractPaid: (orderId, paid) =>
        set((state) => {
          if (state.paidOrders.includes(orderId)) return state
          return {
            paidOrders: [...state.paidOrders, orderId].slice(-50),
            items: state.items.flatMap((item) => {
              const bought = paid.find((p) => p.optionId === item.optionId)?.quantity ?? 0
              return item.quantity > bought ? [{ ...item, quantity: item.quantity - bought }] : []
            }),
          }
        }),
    }),
    {
      name: 'zipbox-cart',
      partialize: ({ items, paidOrders }) => ({ items, paidOrders }),
      merge: (persisted, current) => {
        const saved = persisted as { items?: unknown; paidOrders?: unknown } | undefined
        const paidOrders = Array.isArray(saved?.paidOrders) ? saved.paidOrders.filter((id) => typeof id === 'string') : []
        return { ...current, items: sanitize(saved?.items), paidOrders }
      },
    },
  ),
)

export const useCartCount = () => useCart((state) => state.items.reduce((sum, item) => sum + item.quantity, 0))
