import { Pencil, Trash2 } from 'lucide-react'
import { formatMoney } from '@/features/sales/lib/sale-pos/calculate'
import { formatDate } from '@/shared/lib/date'
import { Button } from '@/shared/ui/button'
import { RegisteredAt } from '@/shared/ui/registered-at'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { getSalePaymentMethodLabel } from '../data/data'
import type { SalePayment } from '../data/schema'
import { PaymentMethodIcon } from './payment-method-icon'

interface SalePaymentRowProps {
  payment: SalePayment
  currency: string
  /** false = solo se ve (venta anulada, cerrada o sin permiso). */
  canManage: boolean
  onEdit: () => void
  onDelete: () => void
}

/** Un pago de la venta: método, fecha, monto y sus botones. */
export function SalePaymentRow({
  payment,
  currency,
  canManage,
  onEdit,
  onDelete,
}: SalePaymentRowProps) {
  return (
    <li className="flex items-center gap-3 py-2">
      <PaymentMethodIcon method={payment.paymentMethod} />

      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium">
          {getSalePaymentMethodLabel(payment.paymentMethod)}
        </span>
        <span className="text-muted-foreground flex flex-wrap gap-x-2 text-xs">
          {formatDate(payment.paymentDate)}
          <RegisteredAt businessDate={payment.paymentDate} createdAt={payment.createdAt} />
        </span>
        {payment.observation && (
          <span className="text-muted-foreground text-xs break-words">{payment.observation}</span>
        )}
      </div>

      <span className="text-sm font-semibold whitespace-nowrap tabular-nums">
        {formatMoney(payment.amount, currency)}
      </span>

      {canManage && (
        <div className="flex shrink-0 items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Editar pago"
                onClick={onEdit}
              >
                <Pencil className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Editar pago</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive size-8"
                aria-label="Eliminar pago"
                onClick={onDelete}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Eliminar pago</TooltipContent>
          </Tooltip>
        </div>
      )}
    </li>
  )
}
