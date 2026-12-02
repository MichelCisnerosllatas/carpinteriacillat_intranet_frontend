'use client'

import { Bot, Inbox, MailCheck, MailWarning } from 'lucide-react'
import { KpiCard } from '@/shared/ui/dashboard'
import type { DashboardCalendarPeriodDto } from '@/features/dashboard/shared/model/dashboard-common.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportHref } from '@/features/dashboard/shared/lib/use-report-href'
import { useSnapshotRange } from '@/features/dashboard/shared/lib/use-available-periods'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { AvailabilityHint } from '@/features/dashboard/shared/ui/hints/availability-hint'
import { KpiBlockFallback } from '@/features/dashboard/shared/ui/states/kpi-block-fallback'
import type { CustomerServiceKpisDto } from '../../model/customer-service-summary.dto'

type Props = {
  view: BlockView<PageBlock<CustomerServiceKpisDto>>
  onRetry: () => void
  period: DashboardCalendarPeriodDto | undefined
}

// 4 KPI del Resumen de atención: solicitudes del PERIODO, pendientes ACTUALES (todas las fechas),
// tasa de atención (con numerador y denominador) y chats abiertos HOY. Mensajes y conversaciones
// son unidades distintas: nunca se suman.
export function AttentionSummaryKpis({ view, onRetry, period }: Props) {
  const receivedHref = useReportHref('mensajes')
  // Contador ACTUAL: desde el primer registro del grupo hasta hoy con estado "nuevo" (V5 §2).
  const snapshotRange = useSnapshotRange('customer-service')
  const pendingHref = useReportHref('mensajes', { status: 'nuevo', range: snapshotRange })

  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={4} title='Indicadores de atención' onRetry={onRetry} />
  const { block, notice } = view

  return (
    <>
      <KpiCard
        title='Solicitudes recibidas'
        icon={Inbox}
        value={formatCount(block.contacts_received)}
        action={<AvailabilityHint reason={notice} />}
        description={`Descartadas: ${formatCount(block.contacts_discarded)}`}
        footer={<ReportLink href={receivedHref} label='Ver reporte' />}
      />
      <KpiCard
        title='Pendientes actuales'
        icon={MailWarning}
        value={formatCount(block.contacts_pending_current.count)}
        description={block.contacts_pending_current.label}
        footer={<ReportLink href={pendingHref} label='Ver pendientes' />}
      />
      <KpiCard
        title='Tasa de atención'
        icon={MailCheck}
        value={formatPct(block.attended_rate_pct, 'Sin solicitudes')}
        action={<FormulaHint meta={block.meta} field='attended_rate_pct' period={period} />}
        description={`${formatCount(block.contacts_attended)} de ${formatCount(block.contacts_received)} solicitudes atendidas`}
      />
      <KpiCard
        title='Chats abiertos'
        icon={Bot}
        value={formatCount(block.chatbot_open_current.count)}
        description={block.chatbot_open_current.label}
      />
    </>
  )
}
