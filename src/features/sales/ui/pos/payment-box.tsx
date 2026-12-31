// src/features/sales/ui/pos/payment-box.tsx
'use client'

import { NumberInput } from '@/shared/ui/number-input'
import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { useSalePosStore } from '../../stores/useSalePosStore'
import type { PaymentMode } from '../../lib/sale-pos'
import { FieldError } from './field-error'
import { PaymentBalance } from './payment-balance'
import { PaymentMethodSelect } from './payment-method-select'

const PAYMENT_MODES: { value: PaymentMode; label: string }[] = [
  { value: 'full', label: 'Pago completo' },
  { value: 'partial', label: 'Adelanto' },
  { value: 'none', label: 'Sin pago' },
]

interface PaymentBoxProps {
  paymentMode: PaymentMode
  total: number
  currency: string
  paidNow: number
  balance: number
  /** false = sin permiso `sales.payments`: la venta se emite "Sin pago". */
  canCollect: boolean
  errorFor: (key: string, prefix?: boolean) => string | undefined
}

/**
 * Cobro de una BOLETA: cuánto paga ahora y con qué. SUNAT siempre la recibe al contado, así que no
 * lleva forma de pago ni cuotas (eso es de la factura: ver invoice-payment-box).
 */
export function PaymentBox({
  paymentMode,
  total,
  currency,
  paidNow,
  balance,
  canCollect,
  errorFor,
}: PaymentBoxProps) {
  const { paymentAmount, paymentMethod, setPaymentMode, setPaymentAmount, setPaymentMethod } =
    useSalePosStore()

  const handleMode = (mode: PaymentMode) => {
    setPaymentMode(mode)
    // Al pasar a "Adelanto" se propone la mitad del total como punto de partida editable.
    if (mode === 'partial' && paymentAmount <= 0) setPaymentAmount(Math.round(total * 50) / 100)
  }

  return (
    <div id="pos-payment" className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="pos-payment-mode" className="text-xs">
            Cobro
          </Label>
          <Select
            value={paymentMode}
            onValueChange={(value) => handleMode(value as PaymentMode)}
            disabled={!canCollect}
          >
            <SelectTrigger id="pos-payment-mode" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_MODES.map((mode) => (
                <SelectItem key={mode.value} value={mode.value}>
                  {mode.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <PaymentMethodSelect
          value={paymentMethod}
          onChange={setPaymentMethod}
          disabled={paymentMode === 'none'}
          invalid={Boolean(errorFor('payment_method'))}
        />
      </div>
      <FieldError message={errorFor('payment_method')} />
      {!canCollect && (
        <p className="text-muted-foreground text-xs">
          No tienes permiso para registrar pagos: la venta se emitirá sin pago.
        </p>
      )}

      {paymentMode === 'partial' && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pos-payment-amount" className="text-xs">
            Monto del adelanto
          </Label>
          <NumberInput
            id="pos-payment-amount"
            value={paymentAmount}
            className="tabular-nums"
            aria-invalid={Boolean(errorFor('payments', true)) || undefined}
            onValueChange={(amount) => setPaymentAmount(amount ?? 0)}
          />
        </div>
      )}
      <FieldError message={errorFor('payments', true)} />

      {/* En "Pago completo" no hace falta repetir números: paga el total y no queda saldo. */}
      {paymentMode !== 'full' && (
        <PaymentBalance paidNow={paidNow} balance={balance} currency={currency} />
      )}
    </div>
  )
}
