import { MAX_QUANTITY } from '../../shared/order.ts'

export function Stepper({ value, onChange, label }: { value: number; onChange: (value: number) => void; label: string }) {
  const button = 'size-12 text-[22px] text-green disabled:text-line'

  return (
    <div className="flex items-center rounded-box border border-line" role="group" aria-label={`${label} 수량`}>
      <button type="button" className={button} aria-label="수량 줄이기" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        −
      </button>
      <output className="w-9 text-center font-bold">{value}</output>
      <button type="button" className={button} aria-label="수량 늘리기" disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  )
}
