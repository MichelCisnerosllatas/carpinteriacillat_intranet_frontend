'use client'

import { MessageSquareQuote, Star } from 'lucide-react'
import { KpiCard, formatNumber } from '@/shared/ui/dashboard'
import type { DashboardCalendarPeriodDto } from '@/features/dashboard/shared/model/dashboard-common.dto'
import type { RatingKpisDto } from '../../model/satisfaction.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatCount } from '@/features/dashboard/shared/lib/formatters'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { InfoPopover } from '@/shared/ui/info-popover'
import { AvailabilityHint } from '@/features/dashboard/shared/ui/hints/availability-hint'
import { KpiBlockFallback } from '@/features/dashboard/shared/ui/states/kpi-block-fallback'

type Props = {
  view: BlockView<PageBlock<RatingKpisDto>>
  onRetry: () => void
  period: DashboardCalendarPeriodDto | undefined
}

// KPI de Satisfacción: valoración media (Σ estrellas / N, con su escala y N) y número de opiniones.
// Sin opiniones → "Sin valoraciones" (nunca 0 estrellas). No es NPS.
export function RatingKpis({ view, onRetry, period }: Props) {
  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={2} title='Valoración' onRetry={onRetry} />
  const { block, notice } = view

  return (
    <>
      <KpiCard
        title='Valoración media'
        icon={Star}
        value={block.average !== null ? `${formatNumber(block.average, 1)} / ${block.scale}` : 'Sin valoraciones'}
        action={
          <>
            <AvailabilityHint reason={notice} />
            <FormulaHint meta={block.meta} field='average' period={period} />
          </>
        }
        description={`Escala 1–${block.scale} · No es NPS`}
      />
      <KpiCard
        title='Opiniones'
        icon={MessageSquareQuote}
        value={formatCount(block.count)}
        action={<InfoPopover>{block.criteria}.</InfoPopover>}
        description='Testimonios publicados con valoración en el periodo'
      />
    </>
  )
}
