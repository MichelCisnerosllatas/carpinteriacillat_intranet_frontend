'use client'

import { useState } from 'react'
import type { Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatAmount, formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { SelectableDonutChart } from '@/features/dashboard/shared/ui/charts/selectable-donut-chart'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { ProformasByStatusDto } from '../../model/proformas-summary.dto'

type Props = {
  view: BlockView<PageBlock<ProformasByStatusDto>>
  onRetry: () => void
  currency: Currency
}

// Distribución por ESTADO ACTUAL de las proformas emitidas en el periodo (estados excluyentes: una
// PENDIENTE vencida se informa como VENCIDA). Dona con el total al centro.
// Tocar un segmento lo filtra: chip "<Estado> ✕" + "Ver reporte ↗" (proformas con ese `status`).
export function ProformasStatusChart({ view, onRetry, currency }: Props) {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
  const buildProformasLink = useReportLinkBuilder('proformas')

  return (
    <DashboardWidgetCard
      title='Proformas por estado'
      description='Estado actual de las emitidas en el periodo'
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='pct' />}
      isEmpty={(block) => block.total_count === 0}
      emptyMessage='Sin proformas emitidas en el periodo.'
      footer={(block) =>
        block.cancelled.count > 0
          ? `Anuladas (fuera del gráfico): ${formatCount(block.cancelled.count)} · ${formatAmount(block.cancelled.total, currency)}`
          : undefined
      }
    >
      {(block) => {
        const selected = block.items.find((item) => item.status === selectedStatus)
        return (
          <>
            <SelectableDonutChart
              ariaLabel='Estados de proformas'
              centerValue={formatCount(block.total_count)}
              centerLabel='proformas'
              selectedId={selectedStatus}
              onSelect={setSelectedStatus}
              segments={block.items.map((item) => ({
                id: item.status,
                label: item.label,
                value: item.count,
                detail: `${formatCount(item.count)} (${formatPct(item.pct)}) · ${formatAmount(item.total, currency)}`,
              }))}
            />
            {selected && (
              <ChartFilterChip
                label={selected.label}
                onClear={() => setSelectedStatus(null)}
                reportHref={buildProformasLink({ status: selected.status })}
              />
            )}
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
