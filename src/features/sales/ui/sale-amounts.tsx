import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { formatMoney, getOperations, type IgvAffectation } from '../lib/sale-pos'

interface SaleAmountsProps {
  affectation: IgvAffectation
  /** Tasa del IGV. null = la venta no lleva IGV. */
  igvRate: number | null
  /** Base sin IGV y con los descuentos ya restados. */
  subtotal: number
  discount: number
  tax: number
  total: number
  currency: string
  /** Explicación junto al IGV. */
  igvHelp?: string
}

/** Montos de la venta con los mismos nombres que salen impresos en la factura o boleta. */
export function SaleAmounts({
  affectation,
  igvRate,
  subtotal,
  discount,
  tax,
  total,
  currency,
  igvHelp,
}: SaleAmountsProps) {
  return (
    <div className="flex flex-col gap-1 text-sm">
      {discount > 0 && (
        <div className="flex justify-between">
          <span className="text-muted-foreground flex items-center gap-1">
            Descuentos
            <InfoTooltip text="Ya está restado en los montos de abajo." />
          </span>
          <span className="tabular-nums">{formatMoney(discount, currency)}</span>
        </div>
      )}
      {getOperations(affectation, subtotal).map(({ label, amount }) => (
        <div key={label} className="flex justify-between">
          <span className="text-muted-foreground">{label}</span>
          <span className="tabular-nums">{formatMoney(amount, currency)}</span>
        </div>
      ))}
      <div className="flex justify-between">
        <span className="text-muted-foreground flex items-center gap-1">
          {igvRate === null ? 'IGV' : `IGV ${igvRate}%`}
          {igvHelp && <InfoTooltip text={igvHelp} />}
        </span>
        <span className="tabular-nums">{formatMoney(tax, currency)}</span>
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-2 border-t pt-2">
        <span className="font-semibold">IMPORTE TOTAL</span>
        <span className="text-2xl font-bold tabular-nums">{formatMoney(total, currency)}</span>
      </div>
    </div>
  )
}
