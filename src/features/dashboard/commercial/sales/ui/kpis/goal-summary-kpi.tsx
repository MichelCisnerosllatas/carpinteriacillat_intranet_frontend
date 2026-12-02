'use client'

import { Settings, Target } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { TextLink } from '@/shared/ui/text-link'
import { KpiCard, type Currency } from '@/shared/ui/dashboard'
import type { DashboardCalendarPeriodDto } from '@/features/dashboard/shared/model/dashboard-common.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatAmount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { DashboardPageLink } from '@/features/dashboard/shared/ui/actions/dashboard-page-link'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { AvailabilityHint } from '@/features/dashboard/shared/ui/hints/availability-hint'
import { KpiBlockFallback } from '@/features/dashboard/shared/ui/states/kpi-block-fallback'
import type { CommercialGoalDto } from '../../../commercial-common.dto'

type Props = {
  view: BlockView<PageBlock<CommercialGoalDto>>
  onRetry: () => void
  currency: Currency
  period: DashboardCalendarPeriodDto | undefined
}

// Card "Meta del mes" en el Resumen de ventas: enlace de texto "Ir a Metas →" y, solo con
// sale_goals.update, "Configurar metas". El % puede pasar de 100 (la barra se limita, la cifra no).
export function GoalSummaryKpi({ view, onRetry, currency, period }: Props) {
  const canConfigure = useCan('sale_goals.update')

  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={1} title='Meta de ventas' onRetry={onRetry} />
  const { block, notice } = view
  const hasGoal = block.amount !== null

  return (
    <KpiCard
      title={`Meta del mes · ${block.month_label}`}
      icon={Target}
      // Sin % (filtro de sucursal) se muestra un guion; el motivo va en el ⚠.
      value={hasGoal ? formatPct(block.progress_pct) : 'Sin meta'}
      progress={hasGoal && block.progress_pct !== null ? block.progress_pct : undefined}
      action={
        <>
          <AvailabilityHint reason={notice ?? (block.comparable ? null : block.not_comparable_reason)} />
          <FormulaHint meta={block.meta} field='progress_pct' period={period} />
        </>
      }
      description={
        hasGoal ? `Vendido ${formatAmount(block.achieved, currency)} de ${formatAmount(block.amount, currency)}` : undefined
      }
      footer={
        <>
          <DashboardPageLink page='commercial.goals' label='Ir a Metas' />
          {canConfigure && (
            <TextLink href='/sale-goals' icon={<Settings />}>
              Configurar metas
            </TextLink>
          )}
        </>
      }
    />
  )
}
