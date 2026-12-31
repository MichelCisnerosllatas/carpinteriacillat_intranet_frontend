'use client'

import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

interface PaymentTermsFieldProps {
  isCredit: boolean
  /** true = al editar, los pagos ya cubren el total: no queda nada para cuotas. */
  isFullyPaid: boolean
  hasBalance: boolean
  onChange: (isCredit: boolean) => void
}

/** Forma de pago de la factura, la que recibe SUNAT: Contado o Crédito. */
export function PaymentTermsField({
  isCredit,
  isFullyPaid,
  hasBalance,
  onChange,
}: PaymentTermsFieldProps) {
  const getNotice = (): string | null => {
    if (isFullyPaid) return 'Esta venta ya está pagada: va al contado.'
    if (!isCredit && hasBalance)
      return 'Queda saldo, pero SUNAT recibirá la factura al contado. Si el cliente pagará después, elige Crédito.'
    return null
  }
  const notice = getNotice()

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor="pos-payment-terms" className="text-xs">
        Forma de pago
        <InfoTooltip text="Contado: paga todo ahora, con cualquier método. Crédito: queda debiendo y paga en cuotas." />
      </Label>
      <Select
        value={isCredit ? 'credito' : 'contado'}
        disabled={isFullyPaid}
        onValueChange={(value) => onChange(value === 'credito')}
      >
        <SelectTrigger id="pos-payment-terms" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="contado">Contado</SelectItem>
          <SelectItem value="credito">Crédito (cuotas)</SelectItem>
        </SelectContent>
      </Select>
      {notice && <p className="text-muted-foreground text-xs">{notice}</p>}
    </div>
  )
}
