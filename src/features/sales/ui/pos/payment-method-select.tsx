'use client'

import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { SALE_PAYMENT_METHODS } from '@/features/sale-payments'

interface PaymentMethodSelectProps {
  id?: string
  value: string | null
  onChange: (method: string) => void
  disabled?: boolean
  invalid?: boolean
}

/** Método de pago: efectivo, Yape, transferencia... */
export function PaymentMethodSelect({
  id = 'pos-payment-method',
  value,
  onChange,
  disabled = false,
  invalid = false,
}: PaymentMethodSelectProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs">
        Método de pago
      </Label>
      <Select value={value ?? ''} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id={id} className="w-full" aria-invalid={invalid || undefined}>
          <SelectValue placeholder="Elegir..." />
        </SelectTrigger>
        <SelectContent>
          {SALE_PAYMENT_METHODS.map((method) => (
            <SelectItem key={method.value} value={method.value}>
              {method.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
