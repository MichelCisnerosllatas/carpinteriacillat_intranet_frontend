import { formatMoney } from '../../lib/sale-pos'

interface NoteTotalsProps {
  subtotal: number
  tax: number
  total: number
  currency: string
}

/** Cuadro con el subtotal, el IGV y el total de la nota. */
export function NoteTotals({ subtotal, tax, total, currency }: NoteTotalsProps) {
  return (
    <div className="ml-auto flex w-full max-w-xs flex-col gap-1 rounded-lg border p-3 text-sm">
      <div className="flex justify-between">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="font-medium">{formatMoney(subtotal, currency)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-muted-foreground">IGV</span>
        <span className="font-medium">{formatMoney(tax, currency)}</span>
      </div>
      <div className="mt-1 flex justify-between border-t pt-1 text-lg">
        <span className="font-semibold">Total</span>
        <span className="font-bold">{formatMoney(total, currency)}</span>
      </div>
    </div>
  )
}
