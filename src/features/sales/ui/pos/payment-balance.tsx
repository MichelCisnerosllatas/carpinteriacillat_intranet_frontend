import { cn } from '@/shared/lib/utils'
import { formatMoney } from '../../lib/sale-pos'

interface PaymentBalanceProps {
  paidNow: number
  balance: number
  currency: string
}

/** Recuadro "Paga ahora / Saldo pendiente". */
export function PaymentBalance({ paidNow, balance, currency }: PaymentBalanceProps) {
  return (
    <div className="bg-muted/40 flex flex-col gap-1 rounded-md px-3 py-2 text-sm">
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground">Paga ahora</span>
        <span className="font-medium tabular-nums">{formatMoney(paidNow, currency)}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground">Saldo pendiente</span>
        <span
          className={cn(
            'font-semibold tabular-nums',
            balance > 0
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-teal-600 dark:text-teal-400'
          )}
        >
          {formatMoney(balance, currency)}
        </span>
      </div>
    </div>
  )
}
