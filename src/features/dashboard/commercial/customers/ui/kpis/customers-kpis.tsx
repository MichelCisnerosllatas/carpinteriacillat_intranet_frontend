'use client'

import { Repeat, ShoppingBag, UserPlus, Users } from 'lucide-react'
import { InfoPopover } from '@/shared/ui/info-popover'
import { KpiCard } from '@/shared/ui/dashboard'
import type { DashboardCalendarPeriodDto } from '@/features/dashboard/shared/model/dashboard-common.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatCount, formatDate, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportHref } from '@/features/dashboard/shared/lib/use-report-href'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { AvailabilityHint } from '@/features/dashboard/shared/ui/hints/availability-hint'
import { KpiBlockFallback } from '@/features/dashboard/shared/ui/states/kpi-block-fallback'
import type { CustomersKpisDto } from '../../model/customers.dto'

type Props = {
  view: BlockView<PageBlock<CustomersKpisDto>>
  onRetry: () => void
  period: DashboardCalendarPeriodDto | undefined
}

// 4 KPI de Clientes con definiciones VERIFICABLES (vienen del backend, dentro de la ⓘ):
//   compradores distintos · nuevos (primera compra del alcance en el periodo) · recurrentes
//   (ya compraron antes del periodo) · ventas a "Cliente varios" (no son compradores distintos).
export function CustomersKpis({ view, onRetry, period }: Props) {
  const clientsHref = useReportHref('clientes')

  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={4} title='Indicadores de clientes' onRetry={onRetry} />
  const { block, notice } = view

  return (
    <>
      <KpiCard
        title='Compradores distintos'
        icon={Users}
        value={formatCount(block.buyers_count)}
        action={
          <>
            <AvailabilityHint reason={notice} />
            <InfoPopover label='Qué se cuenta'>{block.definitions.buyers}.</InfoPopover>
          </>
        }
        description={block.history_from ? `Historial desde ${formatDate(block.history_from)}` : undefined}
        footer={<ReportLink href={clientsHref} label='Ver reporte' />}
      />
      <KpiCard
        title='Clientes nuevos'
        icon={UserPlus}
        value={formatCount(block.new_count)}
        action={
          <FormulaHint meta={block.meta} field='new_pct' period={period} note={`${block.definitions.new}.`} />
        }
        description={`${formatPct(block.new_pct, 'Sin compradores')} de los compradores`}
      />
      <KpiCard
        title='Clientes recurrentes'
        icon={Repeat}
        value={formatCount(block.recurring_count)}
        action={
          <FormulaHint
            meta={block.meta}
            field='recurring_pct'
            period={period}
            note={`${block.definitions.recurring}.`}
          />
        }
        description={`${formatPct(block.recurring_pct, 'Sin compradores')} de los compradores`}
      />
      <KpiCard
        title='Ventas a "Cliente varios"'
        icon={ShoppingBag}
        value={formatCount(block.walk_in_sales_count)}
        description='Ventas sin cliente registrado: no cuentan como compradores distintos'
      />
    </>
  )
}
