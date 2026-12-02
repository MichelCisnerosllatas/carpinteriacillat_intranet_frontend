'use client'

import { CHART_COMPARE, CHART_PRIMARY, type Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import {
  BEFORE_START_MESSAGE,
  hasVisiblePoints,
  parseAmount,
  toMonthlyRows,
} from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmountCompact, formatChartAmount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { MonthlyBarChart } from '@/features/dashboard/shared/ui/charts/monthly-bar-chart'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { GoalsMonthlyDto } from '../../model/goals.dto'

type Props = {
  view: BlockView<PageBlock<GoalsMonthlyDto>>
  onRetry: () => void
  currency: Currency
  selectedMonth: number | null
  onToggleMonth: (month: number) => void
  onClearMonth: () => void
}

// Gráfico PRINCIPAL de Metas: barras AGRUPADAS vendido (amarillo) vs meta (azul) por mes, en el
// MISMO eje. El tooltip (único lugar con valores) muestra el cumplimiento sin recortar (125 %).
// Tocar una barra filtra el mes de la barra global: chip "<Mes> ✕" + "Ver reporte ↗".
export function GoalsMonthlyChart({ view, onRetry, currency, selectedMonth, onToggleMonth, onClearMonth }: Props) {
  const buildSellersLink = useReportLinkBuilder('vendedores')

  return (
    <DashboardWidgetCard
      title='Vendido vs meta por mes'
      description={(block) => `Meta ${block.scope}`}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='progress_pct' />}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
      footer={(block) =>
        !block.comparable ? (block.not_comparable_reason ?? 'Con filtro de sucursal la meta no es comparable.') : undefined
      }
    >
      {(block) => {
        const rows = toMonthlyRows(block.months, (month) => ({
          sales: parseAmount(month.sales_total),
          goal: parseAmount(month.goal),
        }))
        const selected = block.months.find((month) => month.month_number === selectedMonth)
        return (
          <>
            <MonthlyBarChart
              rows={rows}
              series={[
                { key: 'sales', label: 'Vendido', color: CHART_PRIMARY },
                { key: 'goal', label: 'Meta', color: CHART_COMPARE },
              ]}
              selectedMonth={selectedMonth}
              onToggleMonth={onToggleMonth}
              formatValue={(value, key) =>
                formatChartAmount(value, currency, key === 'goal' ? 'Sin meta' : 'No transcurrido')
              }
              formatAxis={(value) => formatAmountCompact(value, currency)}
              tooltipExtra={(row) => {
                const month = block.months.find((item) => item.month_number === row.monthNumber)
                if (!month || month.is_future) return []
                return [
                  {
                    label: 'Cumplimiento',
                    value: formatPct(month.progress_pct, month.goal === null ? 'Sin meta' : 'No comparable'),
                  },
                ]
              }}
            />
            {selected && (
              <ChartFilterChip
                label={selected.label}
                onClear={onClearMonth}
                reportHref={buildSellersLink({ month: selected.month_number })}
              />
            )}
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
