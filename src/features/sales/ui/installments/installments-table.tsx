import { formatDate } from '@/shared/lib/date'
import type { InstallmentView } from '../../data/schema'
import { formatMoney } from '../../lib/sale-pos'

interface InstallmentsTableProps {
  installments: InstallmentView[]
  currency: string
}

/** Cuotas de solo lectura: número, vencimiento y monto. */
export function InstallmentsTable({ installments, currency }: InstallmentsTableProps) {
  return (
    <ul className="divide-y rounded-lg border text-sm">
      {installments.map((installment, i) => (
        <li key={i} className="flex items-center justify-between gap-3 px-3 py-2">
          <span className="text-muted-foreground">Cuota {i + 1}</span>
          <span>Vence el {formatDate(installment.dueDate)}</span>
          <span className="font-medium tabular-nums">
            {formatMoney(installment.amount, currency)}
          </span>
        </li>
      ))}
    </ul>
  )
}
