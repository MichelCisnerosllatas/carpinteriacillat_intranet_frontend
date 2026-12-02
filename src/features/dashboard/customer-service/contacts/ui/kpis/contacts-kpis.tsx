'use client'

import { Inbox, MailCheck, MailWarning, Percent } from 'lucide-react'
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
import type { ContactsKpisDto } from '../../model/contacts.dto'

type Props = {
  view: BlockView<PageBlock<ContactsKpisDto>>
  onRetry: () => void
  period: DashboardCalendarPeriodDto | undefined
}

// 4 KPI de Mensajes de contacto (cohorte = mensajes RECIBIDOS en el periodo, estado ACTUAL):
// recibidos, atendidos, pendientes (del periodo y, aparte, los de hoy de todas las fechas) y tasa.
export function ContactsKpis({ view, onRetry, period }: Props) {
  const receivedHref = useReportHref('mensajes')
  const attendedHref = useReportHref('mensajes', { status: 'atendido' })
  // Pendientes de HOY: desde el primer registro del grupo hasta hoy (V5 §2).
  const snapshotRange = useSnapshotRange('customer-service')
  const pendingNowHref = useReportHref('mensajes', { status: 'nuevo', range: snapshotRange })

  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={4} title='Indicadores de mensajes' onRetry={onRetry} />
  const { block, notice } = view

  return (
    <>
      <KpiCard
        title='Recibidos'
        icon={Inbox}
        value={formatCount(block.received_count)}
        action={<AvailabilityHint reason={notice} />}
        description={`Descartados: ${formatCount(block.discarded_count)}`}
        footer={<ReportLink href={receivedHref} label='Ver reporte' />}
      />
      <KpiCard
        title='Atendidos'
        icon={MailCheck}
        value={formatCount(block.attended_count)}
        footer={<ReportLink href={attendedHref} label='Ver atendidos' />}
      />
      <KpiCard
        title='Pendientes'
        icon={MailWarning}
        value={formatCount(block.pending_count)}
        description={`Del periodo · Hoy, de todas las fechas: ${formatCount(block.pending_current.count)}`}
        footer={<ReportLink href={pendingNowHref} label='Ver pendientes de hoy' />}
      />
      <KpiCard
        title='Tasa de atención'
        icon={Percent}
        value={formatPct(block.attended_rate_pct, 'Sin mensajes')}
        action={<FormulaHint meta={block.meta} field='attended_rate_pct' period={period} />}
        description={`${formatCount(block.attended_count)} de ${formatCount(block.received_count)} mensajes`}
      />
    </>
  )
}
