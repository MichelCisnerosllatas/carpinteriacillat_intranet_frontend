'use client'

import { ProgressBar, type Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { GoalsAnnualDto } from '../../model/goals.dto'

type Props = {
  view: BlockView<PageBlock<GoalsAnnualDto>>
  onRetry: () => void
  currency: Currency
}

// Resumen anual de metas. La META ANUAL solo existe si los 12 meses tienen meta (is_complete);
// si no, se muestra la suma de las metas configuradas y el aviso del backend (availability.partial).
export function GoalsAnnualCard({ view, onRetry, currency }: Props) {
  return (
    <DashboardWidgetCard
      title='Meta anual'
      description={(block) => `${formatCount(block.months_with_goal)} de 12 meses con meta`}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='progress_pct' />}
    >
      {(block) => {
        const reached = (parseAmount(block.excess) ?? 0) > 0
        return (
          <dl className='grid grid-cols-2 gap-3 text-sm'>
            <div className='bg-muted/50 rounded-lg p-3'>
              <dt className='text-muted-foreground text-xs'>Meta anual</dt>
              <dd className='font-semibold tabular-nums'>
                {formatAmount(block.annual_goal, currency, 'No definida (faltan meses)')}
              </dd>
            </div>
            <div className='bg-muted/50 rounded-lg p-3'>
              <dt className='text-muted-foreground text-xs'>Vendido en el año</dt>
              <dd className='font-semibold tabular-nums'>{formatAmount(block.sales_total, currency)}</dd>
            </div>
            <div className='bg-muted/50 rounded-lg p-3'>
              <dt className='text-muted-foreground text-xs'>Metas configuradas (suma)</dt>
              <dd className='font-semibold tabular-nums'>{formatAmount(block.configured_goals_total, currency)}</dd>
            </div>
            <div className='bg-muted/50 rounded-lg p-3'>
              <dt className='text-muted-foreground text-xs'>{reached ? 'Excedente' : 'Faltante'}</dt>
              <dd className='font-semibold tabular-nums'>
                {formatAmount(reached ? block.excess : block.remaining, currency)}
              </dd>
            </div>
            {block.annual_goal !== null && (
              <div className='col-span-2 flex flex-col gap-1.5'>
                <p className='text-xs'>
                  Cumplimiento anual: <strong className='tabular-nums'>{formatPct(block.progress_pct)}</strong>
                </p>
                <ProgressBar value={block.progress_pct} />
              </div>
            )}
          </dl>
        )
      }}
    </DashboardWidgetCard>
  )
}
