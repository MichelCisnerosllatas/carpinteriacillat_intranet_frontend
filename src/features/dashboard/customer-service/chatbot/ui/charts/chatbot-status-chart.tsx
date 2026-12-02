'use client'

import type { ChatbotByStatusDto } from '../../model/chatbot.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { SelectableDonutChart } from '@/features/dashboard/shared/ui/charts/selectable-donut-chart'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Props = {
  view: BlockView<PageBlock<ChatbotByStatusDto>>
  onRetry: () => void
}

// Dona de estados ACTUALES de las conversaciones iniciadas en el periodo (abierta / atendida /
// cerrada: excluyentes) con el total al centro. No hay reporte del chatbot: la dona no es
// clickeable (los valores están en el tooltip y en la leyenda).
export function ChatbotStatusChart({ view, onRetry }: Props) {
  return (
    <DashboardWidgetCard
      title='Estados de las conversaciones'
      description={(block) => block.base}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='pct' />}
      isEmpty={(block) => block.total_count === 0}
      emptyMessage='Sin conversaciones en el periodo.'
    >
      {(block) => (
        <SelectableDonutChart
          ariaLabel='Estados de las conversaciones'
          centerValue={formatCount(block.total_count)}
          centerLabel='conversaciones'
          segments={block.items.map((item) => ({
            id: item.status,
            label: item.label,
            value: item.count,
            detail: `${formatCount(item.count)} · ${formatPct(item.pct)}`,
          }))}
        />
      )}
    </DashboardWidgetCard>
  )
}
