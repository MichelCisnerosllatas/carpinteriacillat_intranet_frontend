'use client'

import { PencilLine } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { validateInstallments } from '../../lib/installments'
import { useSalePosStore } from '../../stores/useSalePosStore'
import { FieldError } from '../pos/field-error'
import { InstallmentsTable } from './installments-table'

interface InstallmentsSummaryProps {
  /** Lo que queda por pagar: las cuotas deben sumar esto. */
  balance: number
  error?: string
  onEdit: () => void
}

/** Cuotas ya fijadas, solo para verlas. Se cambian en el modal ("Editar cuotas"). */
export function InstallmentsSummary({ balance, error, onEdit }: InstallmentsSummaryProps) {
  const { installments, currency, issueDate } = useSalePosStore()

  // Pudo cambiar el carrito o la fecha después de fijarlas: se avisa sin esperar a emitir.
  const outdated =
    balance > 0
      ? validateInstallments({ installments, total: balance, issueDate, currency, exact: true })
      : null

  return (
    <div id="pos-installments" className="flex flex-col gap-2">
      <div className="max-h-64 overflow-y-auto">
        <InstallmentsTable installments={installments} currency={currency} />
      </div>
      <FieldError message={error ?? outdated ?? undefined} />
      <Button type="button" variant="outline" size="sm" className="self-start" onClick={onEdit}>
        <PencilLine className="size-4" />
        Editar cuotas
      </Button>
    </div>
  )
}
