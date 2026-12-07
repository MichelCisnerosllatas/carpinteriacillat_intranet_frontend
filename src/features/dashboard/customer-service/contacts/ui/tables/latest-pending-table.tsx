'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import type { LatestPendingDto } from '../../model/contacts.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useSnapshotRange } from '@/features/dashboard/shared/lib/use-available-periods'
import { formatDateTime } from '@/shared/lib/date'
import { formatCount } from '@/features/dashboard/shared/lib/formatters'
import { useReportHref } from '@/features/dashboard/shared/lib/use-report-href'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import { LinkedTableRow } from '@/features/dashboard/shared/ui/tables/linked-table-row'

type Props = {
  view: BlockView<PageBlock<LatestPendingDto>>
  onRetry: () => void
}

// Últimos mensajes SIN ATENDER (foto de hoy, todas las fechas). Sin email ni teléfono (el backend
// no los manda). Regla de clic V6 §3: la fila abre el mensaje en su módulo (solo con
// contact_messages.view; sin ese permiso no es clickeable).
// Pie → "Ver todos los pendientes ↗" (estado nuevo, desde el primer registro hasta hoy).
export function LatestPendingTable({ view, onRetry }: Props) {
  const canSeeMessages = useCan('contact_messages.view')
  // Foto ACTUAL: desde el primer registro del grupo hasta hoy (V5 §2).
  const snapshotRange = useSnapshotRange('customer-service')
  const pendingHref = useReportHref('mensajes', { status: 'nuevo', range: snapshotRange })

  return (
    <DashboardWidgetCard
      title='Últimos mensajes pendientes'
      description='Sin atender hoy (todas las fechas)'
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => block.items.length === 0}
      emptyMessage='No hay mensajes pendientes. ¡Todo atendido!'
      footer={<ReportLink href={pendingHref} label='Ver todos los pendientes' />}
    >
      {(block) => (
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Tipo de proyecto</TableHead>
                <TableHead>Recibido</TableHead>
                <TableHead className='text-right'>Días esperando</TableHead>
                {canSeeMessages && (
                  <TableHead className='w-10'>
                    <span className='sr-only'>Abrir</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {block.items.map((message) => (
                <LinkedTableRow
                  key={message.id}
                  href={canSeeMessages ? `/contact-messages/${message.id}` : undefined}
                  label={`Abrir mensaje de ${message.name}`}
                  hasLinkColumn={canSeeMessages}
                >
                  <TableCell className='max-w-[200px] truncate font-medium' title={message.name}>
                    {message.name}
                  </TableCell>
                  <TableCell>{message.project_type_label}</TableCell>
                  <TableCell className='tabular-nums'>{formatDateTime(message.received_at)}</TableCell>
                  <TableCell className='text-right tabular-nums'>{formatCount(message.days_waiting)}</TableCell>
                </LinkedTableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </DashboardWidgetCard>
  )
}
