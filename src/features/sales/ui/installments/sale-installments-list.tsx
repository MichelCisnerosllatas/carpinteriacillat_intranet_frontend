import { Wallet } from 'lucide-react'
import { formatDate, todayLocal } from '@/shared/lib/date'
import { Button } from '@/shared/ui/button'
import type { Sale } from '../../data/schema'
import { getInstallmentStatuses } from '../../lib/installments'
import { formatMoney } from '../../lib/sale-pos'
import { InstallmentStatusBadge } from './installment-status-badge'
import { InstallmentsTable } from './installments-table'

interface SaleInstallmentsListProps {
  sale: Sale
  /** false = sin botón "Pagar" (venta anulada, cerrada o sin permiso). */
  canPay: boolean
  /** Se pulsó "Pagar": recibe lo que falta de esa cuota. */
  onPay: (amount: number) => void
}

/** Cuotas de una venta al crédito, con su estado y el botón "Pagar" en la que toca. */
export function SaleInstallmentsList({ sale, canPay, onPay }: SaleInstallmentsListProps) {
  const { currentInstallments: installments, currency, balance } = sale

  // En una venta anulada el estado de las cuotas ya no importa.
  if (sale.status === 'ANULADA') {
    return <InstallmentsTable installments={installments} currency={currency} />
  }

  const statuses = getInstallmentStatuses(installments, balance, todayLocal())
  // Los pagos cubren primero la cuota más antigua: por eso solo se puede pagar esa.
  const nextIndex = statuses.findIndex((status) => status.state !== 'paid')

  return (
    <ul className="divide-y rounded-lg border text-sm">
      {installments.map((installment, i) => (
        <li key={i} className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2">
          <span className="text-muted-foreground w-16">Cuota {i + 1}</span>
          <span className="flex-1 whitespace-nowrap">
            Vence el {formatDate(installment.dueDate)}
          </span>
          <InstallmentStatusBadge
            status={statuses[i]}
            amount={installment.amount}
            currency={currency}
          />
          <span className="w-24 text-right font-medium tabular-nums">
            {formatMoney(installment.amount, currency)}
          </span>
          {canPay && (
            <span className="flex w-24 justify-end">
              {i === nextIndex && (
                <Button size="sm" className="h-8" onClick={() => onPay(statuses[i].missing)}>
                  <Wallet className="size-3.5" />
                  Pagar
                </Button>
              )}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
