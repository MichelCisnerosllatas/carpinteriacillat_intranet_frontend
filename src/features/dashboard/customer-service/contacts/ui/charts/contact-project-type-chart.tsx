'use client'

import type { ContactByProjectTypeDto } from '../../model/contacts.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { RankingBarList } from '@/features/dashboard/shared/ui/charts/ranking-bar-list'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Props = {
  view: BlockView<PageBlock<ContactByProjectTypeDto>>
  onRetry: () => void
}

// Tipos de proyecto pedidos en los mensajes del periodo (un tipo por mensaje; incluye "Sin
// especificar"). Regla de clic V6 §3: la fila abre el reporte de mensajes con ese `project_type`.
export function ContactProjectTypeChart({ view, onRetry }: Props) {
  const buildMessagesLink = useReportLinkBuilder('mensajes')

  return (
    <DashboardWidgetCard
      title='Tipos de proyecto'
      description={(block) => block.base}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='pct' />}
      isEmpty={(block) => block.items.length === 0 || block.total_count === 0}
      emptyMessage='Sin mensajes en el periodo.'
    >
      {(block) => {
        const maxCount = Math.max(...block.items.map((item) => item.count), 0)
        return (
          <RankingBarList
            ariaLabel='Tipos de proyecto'
            items={block.items.map((item) => ({
              id: item.key,
              label: item.label,
              valueLabel: formatCount(item.count),
              shareLabel: formatPct(item.pct),
              barPct: maxCount > 0 ? (item.count / maxCount) * 100 : 0,
              href: buildMessagesLink({ projectType: item.key }),
              linkLabel: `Ver mensajes de ${item.label.toLowerCase()}`,
            }))}
          />
        )
      }}
    </DashboardWidgetCard>
  )
}
