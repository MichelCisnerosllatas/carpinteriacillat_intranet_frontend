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
import {
  formatAmountCompact,
  formatChartAmount,
  formatCount,
  formatPct,
} from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { MonthlyBarChart } from '@/features/dashboard/shared/ui/charts/monthly-bar-chart'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { ConversionCohortsDto } from '../../model/conversion.dto'

type Props = {
  view: BlockView<PageBlock<ConversionCohortsDto>>
  onRetry: () => void
  currency: Currency
  selectedMonth: number | null
  onToggleMonth: (month: number) => void
  onClearMonth: () => void
}

// Gráfico PRINCIPAL de Conversión: por COHORTE (mes de emisión de la proforma), importe cotizado
// (amarillo) vs ventas vinculadas reales (azul), mismo eje. El tooltip agrega la tasa con su base
// ("50 %: 2 de 4 proformas"): es el único lugar con valores. Tocar una barra filtra el mes de la barra
// global: chip "Cohorte <Mes> ✕" + "Ver reporte ↗" (proformas emitidas ese mes).
export function ConversionCohortsChart({ view, onRetry, currency, selectedMonth, onToggleMonth, onClearMonth }: Props) {
  const buildProformasLink = useReportLinkBuilder('proformas')

  return (
    <DashboardWidgetCard
      title='Cotizado vs ventas vinculadas por cohorte'
      description={(block) => block.basis}
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
    >
      {(block) => {
        const rows = toMonthlyRows(block.months, (month) => ({
          quoted: parseAmount(month.quoted_total),
          sales: parseAmount(month.linked_sales_total),
        }))
        const selected = block.months.find((month) => month.month_number === selectedMonth)
        return (
          <>
            <MonthlyBarChart
              rows={rows}
              series={[
                { key: 'quoted', label: 'Cotizado (proformas del mes)', color: CHART_PRIMARY },
                { key: 'sales', label: 'Ventas vinculadas', color: CHART_COMPARE },
              ]}
              selectedMonth={selectedMonth}
              onToggleMonth={onToggleMonth}
              formatValue={(value) => formatChartAmount(value, currency, 'No transcurrido')}
              formatAxis={(value) => formatAmountCompact(value, currency)}
              tooltipExtra={(row) => {
                const month = block.months.find((item) => item.month_number === row.monthNumber)
                if (!month || month.is_future) return []
                return [
                  {
                    label: 'Conversión',
                    value: `${formatPct(month.conversion_rate_pct, 'Sin emitidas')} · ${formatCount(month.converted_count)} de ${formatCount(month.issued_count)}`,
                  },
                ]
              }}
            />
            {selected && (
              <ChartFilterChip
                label={`Cohorte ${selected.label}`}
                onClear={onClearMonth}
                reportHref={buildProformasLink({ month: selected.month_number })}
              />
            )}
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
