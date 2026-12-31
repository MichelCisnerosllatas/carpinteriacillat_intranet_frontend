'use client'

import { useSalePosStore } from '../../stores/useSalePosStore'
import type { CreditTerms } from '../../stores/useInstallmentsModalStore'
import { InstallmentsModal } from '../installments/installments-modal'
import { InstallmentsSummary } from '../installments/installments-summary'
import { FieldError } from './field-error'
import { PaymentBalance } from './payment-balance'
import { PaymentMethodSelect } from './payment-method-select'
import { PaymentTermsField } from './payment-terms-field'

interface InvoicePaymentBoxProps {
  isEdit: boolean
  isCredit: boolean
  /** true = al editar, los pagos ya cubren el total. */
  isFullyPaid: boolean
  currency: string
  paidNow: number
  /** Lo que queda por pagar: es lo que se reparte en cuotas. */
  creditBalance: number
  /** false = sin permiso `sales.payments`: la venta se emite sin registrar pagos. */
  canCollect: boolean
  onPaymentTermsChange: (isCredit: boolean) => void
  onEditInstallments: () => void
  onSaveInstallments: (terms: CreditTerms) => void
  errorFor: (key: string, prefix?: boolean) => string | undefined
}

/**
 * Pago de una FACTURA, en una sola pregunta:
 *   Contado → paga todo ahora: solo el método de pago
 *   Crédito → queda debiendo: el adelanto y las cuotas se fijan en un modal; aquí solo se ven
 */
export function InvoicePaymentBox({
  isEdit,
  isCredit,
  isFullyPaid,
  currency,
  paidNow,
  creditBalance,
  canCollect,
  onPaymentTermsChange,
  onEditInstallments,
  onSaveInstallments,
  errorFor,
}: InvoicePaymentBoxProps) {
  const { paymentMethod, setPaymentMethod } = useSalePosStore()
  const methodError = errorFor('payment_method')

  return (
    <div id="pos-payment" className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <PaymentTermsField
          isCredit={isCredit}
          isFullyPaid={isFullyPaid}
          hasBalance={creditBalance > 0}
          onChange={onPaymentTermsChange}
        />
        {/* Al editar, los pagos van en su propia sección. */}
        {!isEdit && canCollect && !isCredit && (
          <PaymentMethodSelect
            value={paymentMethod}
            invalid={Boolean(methodError)}
            onChange={setPaymentMethod}
          />
        )}
      </div>

      {!isEdit && !canCollect && (
        <p className="text-muted-foreground text-xs">
          No tienes permiso para registrar pagos: la venta quedará pendiente de cobro.
        </p>
      )}
      <FieldError message={methodError} />
      <FieldError message={errorFor('payments', true)} />

      {isCredit && (
        <>
          {!isEdit && (
            <PaymentBalance paidNow={paidNow} balance={creditBalance} currency={currency} />
          )}
          <InstallmentsSummary
            balance={creditBalance}
            error={errorFor('installments', true)}
            onEdit={onEditInstallments}
          />
        </>
      )}

      <InstallmentsModal onSave={onSaveInstallments} />
    </div>
  )
}
