// src/features/sale-payments/ui/sale-payments-section.tsx
'use client'

import { useState } from 'react'
import { CreditCard, Lock, Plus } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { ACCEPTED_STATUSES } from '@/features/sales/data/billing'
import { formatMoney } from '@/features/sales/lib/sale-pos/calculate'
import type { Sale } from '@/features/sales'
import { SaleInstallmentsList } from '@/features/sales/ui/installments/sale-installments-list'
import { swalDeleteConfirm } from '@/shared/lib/swal'
import { toastSuccess } from '@/shared/lib/toast'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import type { SalePayment } from '../data/schema'
import { useSalePaymentDeleteStore } from '../stores/useSalePaymentDeleteStore'
import { SalePaymentFormDialog } from './sale-payment-form-dialog'
import { SalePaymentRow } from './sale-payment-row'

interface SalePaymentsSectionProps {
  sale: Sale
  /** Mostrar las cuotas de una venta al crédito. En "Editar venta" no: se cambian en su formulario. */
  showInstallments?: boolean
}

/**
 * Card de cobros del detalle y de "Editar venta". Es el único lugar para registrar un pago:
 *
 *   al contado → "Agregar pago"
 *   al crédito → "Pagar", en la cuota que toca
 *
 * Los pagos salen de la misma venta (`sale.payments`), no se piden aparte: así nunca se ven los de
 * otra.
 */
export function SalePaymentsSection({ sale, showInstallments = false }: SalePaymentsSectionProps) {
  const { deleteItem } = useSalePaymentDeleteStore()
  const hasPermission = useCan('sales.payments')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingPayment, setEditingPayment] = useState<SalePayment | null>(null)
  /** Monto ya escrito al abrir el formulario: lo que falta de la cuota. */
  const [initialAmount, setInitialAmount] = useState(0)

  const { currency, balance } = sale
  const isVoided = sale.status === 'ANULADA'
  // Aceptada por SUNAT y pagada por completo: la venta está cerrada, sus pagos ya no se cambian.
  // Con la anulación en proceso sigue cerrada. El backend aplica la misma regla.
  const isClosed =
    [...ACCEPTED_STATUSES, 'anulacion_en_proceso'].includes(sale.billing.status) && balance <= 0
  const canManage = hasPermission && !isVoided && !isClosed
  const canAdd = canManage && balance > 0
  const hasInstallments = showInstallments && sale.currentInstallments.length > 0

  // El más reciente primero.
  const payments = [...sale.payments].sort(
    (a, b) => b.paymentDate.localeCompare(a.paymentDate) || b.id - a.id
  )

  const paymentCount = payments.length > 0 ? ` (${payments.length})` : ''

  const openNewPayment = (amount = 0) => {
    setEditingPayment(null)
    setInitialAmount(amount)
    setDialogOpen(true)
  }

  const openEditPayment = (payment: SalePayment) => {
    setEditingPayment(payment)
    setDialogOpen(true)
  }

  const handleDelete = async (payment: SalePayment) => {
    const amount = formatMoney(payment.amount, currency)
    await swalDeleteConfirm(
      `¿Eliminar este pago de ${amount}?`,
      'El monto volverá al saldo pendiente. Esta acción no se puede deshacer.',
      async ({ close, showError }) => {
        const ok = await deleteItem(payment.id, sale.id)
        if (ok) {
          toastSuccess('Pago eliminado', amount)
          close()
        } else {
          showError('No se pudo eliminar el pago.')
        }
      },
      { title: 'Eliminando...' }
    )
  }

  return (
    <Card className="gap-1 py-3">
      <CardHeader className="flex min-h-8 flex-row items-center justify-between px-4 pb-0">
        <CardTitle className="flex items-center gap-2 text-sm">
          <CreditCard className="size-4" />
          {hasInstallments ? 'Cuotas y cobros' : `Cobros${paymentCount}`}
        </CardTitle>
        {canAdd && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
              Falta {formatMoney(balance, currency)}
            </span>
            {!hasInstallments && (
              <Button size="sm" className="h-8" onClick={() => openNewPayment()}>
                <Plus className="size-3.5" />
                Agregar pago
              </Button>
            )}
          </div>
        )}
      </CardHeader>

      <CardContent className="px-4">
        {isVoided && (
          <p className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs">
            <Lock className="size-3.5 shrink-0" />
            La venta está anulada: ya no acepta pagos.
          </p>
        )}

        {hasInstallments && (
          <>
            <SaleInstallmentsList sale={sale} canPay={canAdd} onPay={openNewPayment} />
            <h3 className="mt-3 text-sm font-medium">Pagos recibidos{paymentCount}</h3>
          </>
        )}

        {payments.length === 0 ? (
          <p className="text-muted-foreground py-3 text-center text-sm">
            Todavía no hay pagos registrados.
          </p>
        ) : (
          <ul className="divide-y">
            {payments.map((payment) => (
              <SalePaymentRow
                key={payment.id}
                payment={payment}
                currency={currency}
                canManage={canManage}
                onEdit={() => openEditPayment(payment)}
                onDelete={() => void handleDelete(payment)}
              />
            ))}
          </ul>
        )}
      </CardContent>

      <SalePaymentFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        saleId={sale.id}
        balance={balance}
        currency={currency}
        editingPayment={editingPayment}
        initialAmount={initialAmount}
      />
    </Card>
  )
}
