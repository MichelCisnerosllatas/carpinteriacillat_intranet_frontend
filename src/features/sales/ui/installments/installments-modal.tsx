'use client'

import { useEffect } from 'react'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { Label } from '@/shared/ui/label'
import { NumberInput } from '@/shared/ui/number-input'
import { formatMoney } from '../../lib/sale-pos'
import {
  getCreditBalance,
  getCreditError,
  useInstallmentsModalStore,
  type CreditTerms,
} from '../../stores/useInstallmentsModalStore'
import { FieldError } from '../pos/field-error'
import { PaymentMethodSelect } from '../pos/payment-method-select'
import { InstallmentsEditor } from './installments-editor'

/** Modal para pactar una factura al crédito. Su lógica está en useInstallmentsModalStore. */
export function InstallmentsModal({ onSave }: { onSave: (terms: CreditTerms) => void }) {
  const modal = useInstallmentsModalStore()
  const balance = getCreditBalance(modal)
  const error = modal.showError ? getCreditError(modal) : null

  // Al salir de la pantalla se cierra: si no, aparecería abierto en la siguiente venta.
  useEffect(() => () => useInstallmentsModalStore.getState().cancelar(), [])

  const handleSave = () => {
    const terms = modal.guardar()
    if (terms) onSave(terms)
  }

  return (
    <Dialog open={modal.isOpen} onOpenChange={(open) => !open && modal.cancelar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cuotas de la factura</DialogTitle>
          <DialogDescription>
            {modal.canAdvance
              ? 'Escribe el adelanto, si lo hay, y reparte el saldo en cuotas.'
              : 'Reparte el saldo en cuotas.'}
          </DialogDescription>
        </DialogHeader>

        {/* Con muchas cuotas se desliza solo esta parte. El p-1 deja ver el borde de los campos. */}
        <div className="-mx-1 flex max-h-[60vh] flex-col gap-4 overflow-y-auto p-1">
          {modal.canAdvance && (
            <div className="grid grid-cols-2 gap-2">
              <div className="flex min-w-0 flex-col gap-1.5">
                <Label htmlFor="credit-advance" className="text-xs">
                  Adelanto (opcional)
                </Label>
                <NumberInput
                  id="credit-advance"
                  value={modal.advance}
                  className="tabular-nums"
                  onValueChange={(amount) => modal.setAdvance(amount ?? 0)}
                />
              </div>
              <PaymentMethodSelect
                id="credit-payment-method"
                value={modal.paymentMethod}
                disabled={modal.advance <= 0}
                onChange={modal.setPaymentMethod}
              />
            </div>
          )}

          <div className="bg-muted/40 flex flex-col gap-1 rounded-md px-3 py-2 text-sm">
            {modal.canAdvance && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total de la venta</span>
                <span className="tabular-nums">{formatMoney(modal.total, modal.currency)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold">
              <span>Saldo a repartir</span>
              <span className="tabular-nums">{formatMoney(balance, modal.currency)}</span>
            </div>
          </div>

          <InstallmentsEditor
            installments={modal.installments}
            total={balance}
            currency={modal.currency}
            issueDate={modal.issueDate}
            onChange={modal.setInstallments}
          />
        </div>

        <FieldError message={error ?? undefined} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={modal.cancelar}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleSave}>
            Guardar cuotas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
