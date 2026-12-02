'use client'

import type { ChatbotTopOptionsDto } from '../../model/chatbot.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { RankingBarList } from '@/features/dashboard/shared/ui/charts/ranking-bar-list'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Props = {
  view: BlockView<PageBlock<ChatbotTopOptionsDto>>
  onRetry: () => void
}

// Opciones de inicio más consultadas (barras horizontales descendentes). Son SELECCIONES, no
// clientes únicos. No hay reporte del chatbot: las filas no tienen destino y no son clickeables.
export function ChatbotOptionsChart({ view, onRetry }: Props) {
  return (
    <DashboardWidgetCard
      title='Opciones más consultadas'
      description={(block) => `${block.base} (selecciones, no clientes únicos)`}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='pct' />}
      isEmpty={(block) => block.items.length === 0}
      emptyMessage='Sin opciones elegidas en el periodo.'
    >
      {(block) => {
        const maxCount = Math.max(...block.items.map((item) => item.count), 0)
        return (
          <RankingBarList
            ariaLabel='Opciones más consultadas'
            items={block.items.map((item) => ({
              id: item.option_key,
              label: item.title,
              valueLabel: formatCount(item.count),
              shareLabel: formatPct(item.pct),
              barPct: maxCount > 0 ? (item.count / maxCount) * 100 : 0,
            }))}
          />
        )
      }}
    </DashboardWidgetCard>
  )
}
