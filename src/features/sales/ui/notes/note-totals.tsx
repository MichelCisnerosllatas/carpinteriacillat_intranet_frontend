import { formatMoney } from '../../lib/sale-pos'

interface NoteTotalsProps {
  subtotal: number
  tax: number
  total: number
  currency: string
}

/** Subtotal, IGV y total de la nota. */
export function NoteTotals({ subtotal, tax, total, currency }: NoteTotalsProps) {
  return (
    <div className="flex w-full flex-col gap-1 text-sm tabular-nums">
      <div className="flex justify-between">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="font-medium">{formatMoney(subtotal, currency)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-muted-foreground">IGV</span>
        <span className="font-medium">{formatMoney(tax, currency)}</span>
      </div>
      <div className="mt-1 flex items-baseline justify-between border-t pt-2">
        <span className="text-base font-semibold">Total</span>
        <span className="text-xl font-bold">{formatMoney(total, currency)}</span>
      </div>
    </div>
  )
}
