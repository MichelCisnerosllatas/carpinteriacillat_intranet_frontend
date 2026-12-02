'use client'

import type { ContactByStatusDto } from '../../../customer-service-common.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { RankingBarList } from '@/features/dashboard/shared/ui/charts/ranking-bar-list'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Props = {
  view: BlockView<PageBlock<ContactByStatusDto>>
  onRetry: () => void
}

// Estados de atención RESUMIDOS (barras horizontales). Es el mismo dato que la dona de "Mensajes de
// contacto", pero aquí en formato compacto para no repetir el mismo gráfico entre páginas.
// Regla de clic V6 §3: la fila abre el reporte de mensajes del periodo con ese `status`.
export function AttentionStatusSummary({ view, onRetry }: Props) {
  const buildMessagesLink = useReportLinkBuilder('mensajes')

  return (
    <DashboardWidgetCard
      title='Estados de atención'
      description={(block) => block.base}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='pct' />}
      isEmpty={(block) => block.total_count === 0}
      emptyMessage='Sin solicitudes en el periodo.'
    >
      {(block) => (
        <RankingBarList
          ariaLabel='Estados de atención'
          items={block.items.map((item) => ({
            id: item.status,
            label: item.label,
            valueLabel: formatCount(item.count),
            shareLabel: formatPct(item.pct),
            barPct: item.pct ?? 0,
            href: buildMessagesLink({ status: item.status }),
            linkLabel: `Ver mensajes: ${item.label.toLowerCase()}`,
          }))}
        />
      )}
    </DashboardWidgetCard>
  )
}
