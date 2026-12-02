'use client'

import { CHART_COMPARE } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { BEFORE_START_MESSAGE, hasVisiblePoints, toMonthlyRows } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { MonthlyLineChart } from '@/features/dashboard/shared/ui/charts/monthly-line-chart'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { ConversionCohortsDto } from '../../model/conversion.dto'

type Props = {
  view: BlockView<PageBlock<ConversionCohortsDto>>
  onRetry: () => void
}

// Evolución mensual de la TASA de conversión (mismo bloque que el gráfico de cohortes, sin otra
// petición). Cada punto lleva su denominador en el tooltip ("50 %: 2 de 4 proformas"); un mes sin
// emitidas queda vacío (null), nunca 0 %.
export function ConversionRateChart({ view, onRetry }: Props) {
  return (
    <DashboardWidgetCard
      title='Tasa de conversión por mes'
      description={(block) =>
        `Total: ${formatPct(block.totals.conversion_rate_pct, 'sin emitidas')} (${formatCount(block.totals.converted_count)} de ${formatCount(block.totals.issued_count)})`
      }
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='conversion_rate_pct' />}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
    >
      {(block) => (
        <MonthlyLineChart
          rows={toMonthlyRows(block.months, (month) => ({ rate: month.conversion_rate_pct }))}
          series={[{ key: 'rate', label: 'Tasa de conversión', color: CHART_COMPARE }]}
          formatValue={(value) => formatPct(value, 'Sin emitidas')}
          formatAxis={(value) => `${value} %`}
          tooltipExtra={(row) => {
            const month = block.months.find((item) => item.month_number === row.monthNumber)
            if (!month || month.is_future) return []
            return [{ label: 'Base', value: `${formatCount(month.converted_count)} de ${formatCount(month.issued_count)} proformas` }]
          }}
          size='secondary'
        />
      )}
    </DashboardWidgetCard>
  )
}
