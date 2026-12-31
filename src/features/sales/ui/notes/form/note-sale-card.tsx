import type { ReactNode } from 'react'
import Link from 'next/link'
import { ExternalLink, ReceiptText } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { formatDate } from '@/shared/lib/date'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Card, CardContent } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { getSalePaymentStatusOption } from '../../../data/data'
import type { NoteReason } from '../../../data/note'
import type { Sale } from '../../../data/schema'
import { formatMoney } from '../../../lib/sale-pos'
import { FieldError } from '../../pos/field-error'
import { SaleProductsTable } from './sale-products-table'

interface NoteSaleCardProps {
  sale: Sale | null
  isLoading: boolean
  reason: NoteReason | null
  error: string | null
  /** Los campos del motivo elegido (vacío si todavía no hay motivo). */
  children: ReactNode
}

/** Datos de la venta elegida y, debajo, los campos del motivo. */
export function NoteSaleCard({ sale, isLoading, reason, error, children }: NoteSaleCardProps) {
  const canViewSale = useCan('sales.view')

  if (isLoading) return <Skeleton className="h-48 w-full rounded-xl" />
  if (!sale) {
    return (
      <div className="text-muted-foreground flex items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-sm">
        <ReceiptText className="size-4 shrink-0" />
        Elige una factura o boleta para ver sus datos y productos.
      </div>
    )
  }

  const payment = getSalePaymentStatusOption(sale.paymentStatus)

  return (
    <Card className="gap-3 py-4">
      <CardContent className="flex flex-col gap-3 px-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="font-semibold">{sale.code}</span>
          <Badge variant="outline" className={cn('text-xs', payment.badge)}>
            {payment.label}
          </Badge>
          <span className="text-muted-foreground">
            {sale.saleDocumentTypeName} · {formatDate(sale.issueDate)}
            {sale.branchName && <> · {sale.branchName}</>}
          </span>
          <span className="font-medium tabular-nums">{formatMoney(sale.total, sale.currency)}</span>
          {canViewSale && (
            // En otra pestaña, para no perder lo escrito en la nota.
            <Link
              href={`/sales/${sale.id}`}
              target="_blank"
              className="text-primary ml-auto inline-flex items-center gap-1 hover:underline"
            >
              Ver venta
              <ExternalLink className="size-3.5" />
            </Link>
          )}
        </div>

        {!reason && (
          <p className="text-muted-foreground text-xs">Elige el motivo para continuar.</p>
        )}

        {reason ? children : <SaleProductsTable sale={sale} />}
        <FieldError message={error ?? undefined} />
      </CardContent>
    </Card>
  )
}
