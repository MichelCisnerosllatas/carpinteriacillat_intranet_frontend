'use client'

import { useState } from 'react'
import type { ContactByStatusDto } from '../../../customer-service-common.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { SelectableDonutChart } from '@/features/dashboard/shared/ui/charts/selectable-donut-chart'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Props = {
  view: BlockView<PageBlock<ContactByStatusDto>>
  onRetry: () => void
}

// Dona de estados ACTUALES de los mensajes del periodo (nuevo / atendido / descartado: estados
// excluyentes) con el total al centro. Tocar un segmento lo filtra: chip "<Estado> ✕" + "Ver reporte ↗"
// (mensajes con ese `status`). Los valores solo están en el tooltip y la leyenda.
export function ContactStatusChart({ view, onRetry }: Props) {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
  const buildMessagesLink = useReportLinkBuilder('mensajes')

  return (
    <DashboardWidgetCard
      title='Estados de los mensajes'
      description={(block) => block.base}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='pct' />}
      isEmpty={(block) => block.total_count === 0}
      emptyMessage='Sin mensajes en el periodo.'
    >
      {(block) => {
        const selected = block.items.find((item) => item.status === selectedStatus)
        return (
          <>
            <SelectableDonutChart
              ariaLabel='Estados de los mensajes'
              centerValue={formatCount(block.total_count)}
              centerLabel='mensajes'
              selectedId={selectedStatus}
              onSelect={setSelectedStatus}
              segments={block.items.map((item) => ({
                id: item.status,
                label: item.label,
                value: item.count,
                detail: `${formatCount(item.count)} · ${formatPct(item.pct)}`,
              }))}
            />
            {selected && (
              <ChartFilterChip
                label={selected.label}
                onClear={() => setSelectedStatus(null)}
                reportHref={buildMessagesLink({ status: selected.status })}
              />
            )}
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
