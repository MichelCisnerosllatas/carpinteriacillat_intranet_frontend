// src/features/sales/ui/pos/summary-panel.tsx
'use client'

import Link from 'next/link'
import { AlertCircle, CheckCircle2, Loader2, Save, Send } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { IconButton } from '@/shared/ui/icon-button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { Card } from '@/shared/ui/card'
import { cn } from '@/shared/lib/utils'
import type { FormDataStatus } from '../../hooks/useSalePos'
import { useSalePosStore } from '../../stores/useSalePosStore'
import type { CreditTerms } from '../../stores/useInstallmentsModalStore'
import { formatMoney, type CartTotals, type PaymentMode, type TaxConfig } from '../../lib/sale-pos'
import type { Sale } from '../../data/schema'
import { SaleAmounts } from '../sale-amounts'
import { InvoicePaymentBox } from './invoice-payment-box'
import { PaymentBox } from './payment-box'

interface SummaryPanelProps {
  isEdit: boolean
  totals: CartTotals
  taxConfig: TaxConfig
  paidNow: number
  balance: number
  /** Lo que se puede repartir en cuotas (al editar descuenta los pagos que ya tiene). */
  creditBalance: number
  isInvoice: boolean
  /** true = factura al crédito, con cuotas. */
  isCredit: boolean
  isFullyPaid: boolean
  paymentMode: PaymentMode
  onPaymentTermsChange: (isCredit: boolean) => void
  onEditInstallments: () => void
  onSaveInstallments: (terms: CreditTerms) => void
  errorFor: (key: string, prefix?: boolean) => string | undefined
  /** Carga del comprobante y el IGV: hasta que esté 'ready' no se puede emitir ni guardar. */
  status: FormDataStatus
  isSubmitting: boolean
  onEmit: () => void
  /** Solo en edición: guarda sin emitir. */
  onSaveDraft?: () => void
  /** Última venta emitida en esta sesión (reemplaza al modal de éxito). */
  lastSale: Sale | null
  /** false = sin permiso para registrar pagos. */
  canCollect: boolean
  /** Lo que falta completar o corregir (vacío si no hay errores). */
  pendingErrors: string[]
}

/**
 * Resumen debajo del carrito: a la izquierda el pago; a la derecha los montos, el importe total y
 * "Emitir venta". En móvil va en una columna y el botón vive en la barra inferior fija.
 */
export function SummaryPanel({
  isEdit,
  totals,
  taxConfig,
  paidNow,
  balance,
  creditBalance,
  isInvoice,
  isCredit,
  isFullyPaid,
  paymentMode,
  onPaymentTermsChange,
  onEditInstallments,
  onSaveInstallments,
  errorFor,
  status,
  isSubmitting,
  onEmit,
  onSaveDraft,
  lastSale,
  canCollect,
  pendingErrors,
}: SummaryPanelProps) {
  const { lines, currency } = useSalePosStore()
  const units = lines.reduce((acc, l) => acc + (Number(l.quantity) || 0), 0)

  // Al editar una boleta los pagos van en su propia sección: aquí no queda nada.
  const hasLeftColumn = isInvoice || !isEdit

  return (
    <Card className="p-4 sm:px-6">
      <div className={cn('grid gap-6', hasLeftColumn && 'lg:grid-cols-2 lg:gap-10')}>
        {/* Izquierda: el pago. En una factura es la forma de pago; en una boleta, el cobro. */}
        {isInvoice ? (
          <InvoicePaymentBox
            isEdit={isEdit}
            isCredit={isCredit}
            isFullyPaid={isFullyPaid}
            currency={currency}
            paidNow={paidNow}
            creditBalance={creditBalance}
            canCollect={canCollect}
            onPaymentTermsChange={onPaymentTermsChange}
            onEditInstallments={onEditInstallments}
            onSaveInstallments={onSaveInstallments}
            errorFor={errorFor}
          />
        ) : (
          !isEdit && (
            <PaymentBox
              paymentMode={paymentMode}
              total={totals.total}
              currency={currency}
              paidNow={paidNow}
              balance={balance}
              canCollect={canCollect}
              errorFor={errorFor}
            />
          )
        )}

        {/* Derecha: operaciones, importe total y, justo debajo, el botón principal. */}
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-col gap-1">
            <SaleAmounts
              affectation={taxConfig.affectation}
              igvRate={taxConfig.taxed ? taxConfig.rate : null}
              subtotal={totals.subtotal}
              discount={totals.discountTotal}
              tax={totals.tax}
              total={totals.total}
              currency={currency}
              // El IGV no se elige por venta: se decide en un solo lugar.
              igvHelp={
                isEdit
                  ? 'El IGV de esta venta quedó fijado al registrarla.'
                  : 'Se activa o desactiva en Configuración de Ventas.'
              }
            />
            <span className="text-muted-foreground text-xs">
              {lines.length} {lines.length === 1 ? 'ítem' : 'ítems'} · {units}{' '}
              {units === 1 ? 'unidad' : 'unidades'}
            </span>
          </div>

          {/* Resumen de errores justo encima del botón: los campos también quedan en rojo. */}
          {pendingErrors.length > 0 && (
            <div
              role="alert"
              className="border-destructive/50 bg-destructive/5 text-destructive flex gap-2 rounded-md border px-3 py-2 text-xs"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-semibold">Revisa los campos en rojo</span>
                <ul className="list-disc pl-4">
                  {pendingErrors.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {status === 'error' && (
            <p className="text-destructive hidden text-xs lg:block">
              No se cargó el comprobante. Reintenta con el botón rojo.
            </p>
          )}

          {/* En móvil el botón principal vive en la barra inferior fija (ver mobile-total-bar). */}
          <div className="hidden gap-2 lg:flex">
            {/* Excepción aprobada: el botón principal lleva ícono + texto (aquí siempre es ≥ lg). */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="lg"
                  className="flex-1"
                  disabled={isSubmitting || status !== 'ready'}
                  onClick={onEmit}
                >
                  {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
                  Emitir venta
                </Button>
              </TooltipTrigger>
              <TooltipContent>Ctrl+Enter</TooltipContent>
            </Tooltip>
            {onSaveDraft && (
              <IconButton
                label="Guardar cambios sin emitir"
                className="size-10"
                disabled={isSubmitting || status !== 'ready'}
                onClick={onSaveDraft}
                icon={<Save />}
              />
            )}
          </div>

          {lastSale && (
            <div className="flex items-center gap-2 rounded-md border border-teal-600/30 bg-teal-600/5 px-3 py-2 text-xs">
              <CheckCircle2 className="size-4 shrink-0 text-teal-600" />
              <span className="min-w-0 flex-1 truncate">
                <span className="text-muted-foreground">Última: </span>
                <span className="font-medium">{lastSale.code}</span>
                {' · '}
                <span className="tabular-nums">
                  {formatMoney(lastSale.total, lastSale.currency)}
                </span>
                {lastSale.balance > 0 && (
                  <span className="text-orange-600 dark:text-orange-400">
                    {' · '}Saldo {formatMoney(lastSale.balance, lastSale.currency)}
                  </span>
                )}
              </span>
              <Link
                href={`/sales/${lastSale.id}`}
                className="text-primary shrink-0 font-medium hover:underline"
              >
                Ver
              </Link>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
