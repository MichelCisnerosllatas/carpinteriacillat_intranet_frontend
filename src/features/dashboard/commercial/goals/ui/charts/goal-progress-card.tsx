'use client'

import { Target } from 'lucide-react'
import { ProgressBar, type Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { CommercialGoalDto } from '../../../commercial-common.dto'

type Props = {
  view: BlockView<PageBlock<CommercialGoalDto>>
  onRetry: () => void
  currency: Currency
}

// Barra de progreso de la meta del mes. La barra se limita visualmente a 100 %; el texto conserva
// la cifra real (ej. 125 %).
export function GoalProgressCard({ view, onRetry, currency }: Props) {
  return (
    <DashboardWidgetCard
      title='Avance de la meta del mes'
      description={(block) => (block.is_month_closed ? 'Mes cerrado' : 'Mes en curso')}
      view={view}
      onRetry={onRetry}
    >
      {(block) => {
        if (block.amount === null) {
          return (
            <p className='text-muted-foreground flex items-center gap-2 text-sm'>
              <Target className='h-4 w-4' /> Sin meta registrada para {block.month_label}.
            </p>
          )
        }
        if (!block.comparable) {
          return (
            <p className='rounded-md border border-dashed p-3 text-sm'>
              No comparable: {block.not_comparable_reason ?? 'la meta no tiene sucursal.'}
            </p>
          )
        }
        const reached = (parseAmount(block.excess) ?? 0) > 0
        return (
          <div className='flex flex-col gap-3'>
            <p className='flex items-baseline gap-2 text-3xl font-bold tabular-nums'>
              {formatPct(block.progress_pct)}
              <span className='text-muted-foreground text-sm font-normal'>de la meta</span>
            </p>
            <ProgressBar value={block.progress_pct} className='h-3' />
            <p className='text-sm'>
              {reached
                ? `Meta superada por ${formatAmount(block.excess, currency)}`
                : `Faltan ${formatAmount(block.remaining, currency)} para la meta de ${formatAmount(block.amount, currency)}`}
            </p>
          </div>
        )
      }}
    </DashboardWidgetCard>
  )
}
