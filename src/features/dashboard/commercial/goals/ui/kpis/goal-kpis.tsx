'use client'

import { CircleDollarSign, Flag, Percent, Target } from 'lucide-react'
import { InfoPopover } from '@/shared/ui/info-popover'
import { KpiCard, type Currency } from '@/shared/ui/dashboard'
import type { DashboardCalendarPeriodDto } from '@/features/dashboard/shared/model/dashboard-common.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatPct } from '@/features/dashboard/shared/lib/formatters'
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

// 4 KPI de Metas: Meta del mes, Vendido, Faltante (o Excedente) y Cumplimiento.
//   Cumplimiento = vendido / meta × 100 (puede pasar de 100 %: el texto nunca se recorta).
//   Faltante = max(meta − vendido, 0) · Excedente = max(vendido − meta, 0).
// Sin meta → "Sin meta" (nunca 0 %). Con filtro de sucursal → "No comparable" con el motivo.
export function GoalKpis({ view, onRetry, currency, period }: Props) {
  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={4} title='Meta del periodo' onRetry={onRetry} />
  const { block, notice } = view
  const hasGoal = block.amount !== null
  const reached = (parseAmount(block.excess) ?? 0) > 0

  return (
    <>
      <KpiCard
        title={`Meta · ${block.month_label}`}
        icon={Target}
        value={formatAmount(block.amount, currency, 'Sin meta')}
        action={
          <>
            <AvailabilityHint reason={notice} />
            <InfoPopover label='Qué meta es'>
              {block.note}. Alcance de la meta: {block.scope}.
            </InfoPopover>
          </>
        }
        description={block.is_month_closed ? 'Mes cerrado' : 'Mes en curso'}
      />
      <KpiCard title='Vendido' icon={CircleDollarSign} value={formatAmount(block.achieved, currency)} />
      <KpiCard
        title={reached ? 'Excedente' : 'Faltante'}
        icon={Flag}
        value={
          !hasGoal
            ? 'Sin meta'
            : !block.comparable
              ? 'No comparable'
              : formatAmount(reached ? block.excess : block.remaining, currency)
        }
        description={
          !block.comparable
            ? (block.not_comparable_reason ?? 'La meta no tiene sucursal.')
            : reached
              ? 'Vendido por encima de la meta'
              : 'Lo que falta para llegar a la meta'
        }
      />
      <KpiCard
        title='Cumplimiento'
        icon={Percent}
        value={!hasGoal ? 'Sin meta' : formatPct(block.progress_pct, 'No comparable')}
        // La barra se limita a 100 %; la cifra de arriba conserva el 125 %.
        progress={hasGoal && block.progress_pct !== null ? block.progress_pct : undefined}
        action={<FormulaHint meta={block.meta} field='progress_pct' period={period} />}
        description={hasGoal ? `${formatAmount(block.achieved, currency)} de ${formatAmount(block.amount, currency)}` : undefined}
      />
    </>
  )
}
