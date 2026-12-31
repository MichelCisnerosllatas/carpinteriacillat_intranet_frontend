'use client'

import { FileMinus2, FilePlus2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { showsBilling } from '../../data/billing'
import { CREDIT_NOTE, DEBIT_NOTE } from '../../data/note'
import type { Sale } from '../../data/schema'
import { useSaleBillingActions } from '../../hooks/useSaleBillingActions'
import { BillingStatusBox } from './billing-status-box'

interface BillingStatusCardProps {
  sale: Sale
  /** Volver a cargar la venta después de una acción. */
  onDone: () => void
}

/** Recuadro SUNAT del detalle de la venta. Si está aceptada, desde aquí se crean sus notas. */
export function BillingStatusCard({ sale, onDone }: BillingStatusCardProps) {
  const actions = useSaleBillingActions(sale, onDone)
  if (!showsBilling(sale)) return null

  return (
    <BillingStatusBox doc={sale} issueDate={sale.issueDate} actions={actions}>
      {actions.canCreateNote && (
        <>
          {/* Con el plazo vencido, la nota de crédito reemplaza a "Anular en SUNAT". */}
          <Button
            size="sm"
            variant={sale.billing.voidExpired ? 'default' : 'outline'}
            onClick={() => actions.crearNota(CREDIT_NOTE)}
          >
            <FileMinus2 className="size-4" />
            {sale.billing.voidExpired ? 'Crear nota de crédito' : 'Nota de crédito'}
          </Button>
          <Button size="sm" variant="outline" onClick={() => actions.crearNota(DEBIT_NOTE)}>
            <FilePlus2 className="size-4" />
            Nota de débito
          </Button>
        </>
      )}
    </BillingStatusBox>
  )
}
