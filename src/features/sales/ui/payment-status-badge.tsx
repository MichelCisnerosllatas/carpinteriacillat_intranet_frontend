import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { getSalePaymentStatusOption } from '../data/data'
import type { SalePaymentStatus } from '../data/schema'

/** Cuánto se cobró de una venta: Pendiente, Parcial o Pagado. */
export function PaymentStatusBadge({ status }: { status: SalePaymentStatus }) {
  const { label, badge } = getSalePaymentStatusOption(status)

  return (
    <Badge variant="outline" className={cn('text-xs', badge)}>
      {label}
    </Badge>
  )
}
