'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import type { Currency } from '@/shared/ui/dashboard'
import { InfoPopover } from '@/shared/ui/info-popover'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatAmount, formatDate } from '@/features/dashboard/shared/lib/formatters'
import { useReportHref } from '@/features/dashboard/shared/lib/use-report-href'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import { LinkedTableRow } from '@/features/dashboard/shared/ui/tables/linked-table-row'
import type { CommercialLatestSalesDto } from '../../model/sales.dto'
import { PaymentStatusBadge } from './payment-status-badge'
import { SaleStatusBadge } from './sale-status-badge'

type Props = {
  view: BlockView<PageBlock<CommercialLatestSalesDto>>
  onRetry: () => void
  currency: Currency
}

// Últimas ventas del periodo (incluye anuladas con su estado; el saldo es el ACTUAL).
// Regla de clic V6 §3: la fila abre la venta (solo con sales.view; sin ese permiso no es clickeable).
// Pie → "Ver registro de ventas ↗".
export function LatestSalesTable({ view, onRetry, currency }: Props) {
  // Abrir la venta exige su permiso operativo (tener el widget no lo da).
  const canSeeSales = useCan('sales.view')
  const reportHref = useReportHref('ventas')

  return (
    <DashboardWidgetCard
      title='Últimas ventas'
      action={(block) => (
        <InfoPopover label='Qué se muestra'>
          Hasta {block.limit} ventas del periodo, incluidas las anuladas. El saldo es el de hoy.
        </InfoPopover>
      )}
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => block.items.length === 0}
      emptyMessage='Sin ventas en el periodo.'
      footer={<ReportLink href={reportHref} label='Ver registro de ventas' />}
    >
      {(block) => (
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className='text-right'>Total</TableHead>
                <TableHead className='text-right'>Saldo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Pago</TableHead>
                {canSeeSales && (
                  <TableHead className='w-10'>
                    <span className='sr-only'>Abrir</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {block.items.map((sale) => (
                <LinkedTableRow
                  key={sale.id}
                  href={canSeeSales ? `/sales/${sale.id}` : undefined}
                  label={`Abrir venta ${sale.code}`}
                  hasLinkColumn={canSeeSales}
                >
                  <TableCell className='font-medium'>{sale.code}</TableCell>
                  <TableCell className='max-w-[220px] truncate' title={sale.client_name}>
                    {sale.client_name}
                  </TableCell>
                  <TableCell className='tabular-nums'>{formatDate(sale.issue_date)}</TableCell>
                  <TableCell className='text-right tabular-nums'>{formatAmount(sale.total, currency)}</TableCell>
                  <TableCell className='text-right tabular-nums'>{formatAmount(sale.balance, currency)}</TableCell>
                  <TableCell>
                    <SaleStatusBadge status={sale.status} label={sale.status_label} />
                  </TableCell>
                  <TableCell>
                    <PaymentStatusBadge status={sale.payment_status} label={sale.payment_status_label} />
                  </TableCell>
                </LinkedTableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </DashboardWidgetCard>
  )
}
