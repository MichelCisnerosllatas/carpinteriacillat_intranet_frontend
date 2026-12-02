'use client'

import { CalendarClock, FileCheck2, FileClock, Wallet } from 'lucide-react'
import { InfoPopover } from '@/shared/ui/info-popover'
import { KpiCard, type Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatAmount, formatCount } from '@/features/dashboard/shared/lib/formatters'
import { useReportHref } from '@/features/dashboard/shared/lib/use-report-href'
import { useSnapshotRange } from '@/features/dashboard/shared/lib/use-available-periods'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { AvailabilityHint } from '@/features/dashboard/shared/ui/hints/availability-hint'
import { KpiBlockFallback } from '@/features/dashboard/shared/ui/states/kpi-block-fallback'
import type { OpportunitiesKpisDto } from '../../model/opportunities.dto'

type Props = {
  view: BlockView<PageBlock<OpportunitiesKpisDto>>
  onRetry: () => void
  currency: Currency
}

// 4 KPI de Oportunidades: FOTO ACTUAL de las proformas abiertas hoy (todas las fechas de
// emisión). No es un ingreso ni una probabilidad de cierre (no se inventa).
// Los enlaces abren el reporte desde el primer registro de proformas hasta hoy (V5 §2).
export function OpportunitiesKpis({ view, onRetry, currency }: Props) {
  const range = useSnapshotRange('proformas')
  const pendingHref = useReportHref('proformas', { status: 'PENDIENTE', range })
  const acceptedHref = useReportHref('proformas', { stage: 'accepted_without_sale', range })

  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={4} title='Oportunidades' onRetry={onRetry} />
  const { block, notice } = view

  return (
    <>
      <KpiCard
        title='Pendientes vigentes'
        icon={FileClock}
        value={formatCount(block.pending_valid.count)}
        action={<AvailabilityHint reason={notice} />}
        description={formatAmount(block.pending_valid.total, currency)}
        footer={<ReportLink href={pendingHref} label='Ver pendientes' />}
      />
      <KpiCard
        title='Aceptadas sin venta'
        icon={FileCheck2}
        value={formatCount(block.accepted_without_sale.count)}
        description={formatAmount(block.accepted_without_sale.total, currency)}
        footer={<ReportLink href={acceptedHref} label='Ver aceptadas sin venta' />}
      />
      <KpiCard
        title='Importe abierto'
        icon={Wallet}
        value={formatAmount(block.open_total, currency)}
        action={<InfoPopover label='Qué se suma'>Pendientes vigentes + aceptadas sin venta. {block.note}</InfoPopover>}
        description='No es un ingreso ni una probabilidad de cierre'
      />
      <KpiCard
        title={`Vencen en ${block.days} días`}
        icon={CalendarClock}
        value={formatCount(block.expiring_soon.count)}
        description={`${formatAmount(block.expiring_soon.total, currency)} · Ya vencidas: ${formatCount(block.expired.count)} (${formatAmount(block.expired.total, currency)})`}
      />
    </>
  )
}
