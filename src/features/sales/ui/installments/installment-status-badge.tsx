import { Badge } from '@/shared/ui/badge'
import type { InstallmentStatus } from '../../lib/installments'
import { formatMoney } from '../../lib/sale-pos'

const STYLES: Record<InstallmentStatus['state'], string> = {
  paid: 'border-emerald-300 bg-emerald-100/40 text-emerald-800 dark:text-emerald-200',
  partial: 'border-amber-300 bg-amber-100/40 text-amber-900 dark:text-amber-200',
  pending: 'text-muted-foreground',
  overdue: 'border-destructive/40 bg-destructive/10 text-destructive',
}

interface InstallmentStatusBadgeProps {
  status: InstallmentStatus
  /** Monto de la cuota: para saber si ya se pagó una parte. */
  amount: number
  currency: string
}

/** Pagada · Falta S/ X · Pendiente · Vencida. */
export function InstallmentStatusBadge({ status, amount, currency }: InstallmentStatusBadgeProps) {
  const { state, missing } = status
  const missingMoney = formatMoney(missing, currency)

  const label = {
    paid: 'Pagada',
    partial: `Falta ${missingMoney}`,
    pending: 'Pendiente',
    overdue: missing < amount ? `Vencida · falta ${missingMoney}` : 'Vencida',
  }[state]

  return (
    <Badge variant="outline" className={STYLES[state]}>
      {label}
    </Badge>
  )
}
