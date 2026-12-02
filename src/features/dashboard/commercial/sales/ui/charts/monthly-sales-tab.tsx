'use client'

import { useState } from 'react'
import { CHART_COMPARE, CHART_PRIMARY, chartColor, type Currency } from '@/shared/ui/dashboard'
import { InfoPopover } from '@/shared/ui/info-popover'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import {
  BEFORE_START_MESSAGE,
  hasVisiblePoints,
  parseAmount,
  toMonthlyRows,
} from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmountCompact, formatChartAmount, formatCount } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { MonthlyBarChart, type MonthlySeries } from '@/features/dashboard/shared/ui/charts/monthly-bar-chart'
import { BlockViewBody } from '@/features/dashboard/shared/ui/states/block-view-body'
import type { AnnualSalesDto } from '../../model/sales.dto'
import { SeriesCheckbox } from './series-checkbox'

type Props = {
  view: BlockView<PageBlock<AnnualSalesDto>>
  onRetry: () => void
  currency: Currency
  /** Mes de la barra global (null = todo el año). */
  selectedMonth: number | null
  onToggleMonth: (month: number) => void
  onClearMonth: () => void
}

const GOAL_COLOR = chartColor(3)
const COLLECTIONS_COLOR = chartColor(2)

// Pestaña "Por mes" del Flujo de ventas: barras de lo vendido cada mes desde el primer registro.
// Casillas para sumar la Meta (línea), los Cobros y el año anterior (solo si ese año tuvo ventas).
// Tocar una barra filtra el mes de la barra global: aparece el chip "<Mes> ✕" + "Ver reporte ↗".
// Los valores solo están en el tooltip.
export function MonthlySalesTab({ view, onRetry, currency, selectedMonth, onToggleMonth, onClearMonth }: Props) {
  const [showGoal, setShowGoal] = useState(true)
  const [showCollections, setShowCollections] = useState(false)
  const [showPreviousYear, setShowPreviousYear] = useState(false)
  const buildSalesLink = useReportLinkBuilder('ventas')

  return (
    <BlockViewBody
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
    >
      {(block) => {
        // Meta y cobros solo existen si el rol tiene esos widgets (key ausente ≠ null).
        const hasGoal = block.months.some((month) => 'goal' in month)
        const hasCollections = block.months.some((month) => 'collected_total' in month)
        // El año anterior solo se ofrece si ese año tuvo ventas.
        const hasPreviousYear = block.months.some((month) => (parseAmount(month.previous_year_sales_total) ?? 0) > 0)
        const previousYear = String(block.year - 1)

        const rows = toMonthlyRows(block.months, (month) => ({
          sales: parseAmount(month.sales_total),
          previous_year: parseAmount(month.previous_year_sales_total),
          collections: 'collected_total' in month ? parseAmount(month.collected_total) : null,
          goal: 'goal' in month ? parseAmount(month.goal) : null,
        }))
        const series: MonthlySeries[] = [
          { key: 'sales', label: 'Vendido', color: CHART_PRIMARY },
          ...(hasPreviousYear && showPreviousYear
            ? [{ key: 'previous_year', label: `Vendido ${previousYear}`, color: CHART_COMPARE }]
            : []),
          ...(hasCollections && showCollections ? [{ key: 'collections', label: 'Cobros', color: COLLECTIONS_COLOR }] : []),
          ...(hasGoal && showGoal
            ? [{ key: 'goal', label: 'Meta', color: GOAL_COLOR, type: 'line' as const, dashed: true }]
            : []),
        ]
        const selected = block.months.find((month) => month.month_number === selectedMonth)

        return (
          <div className='flex min-w-0 flex-col gap-3'>
            <div className='flex flex-wrap items-center gap-x-4 gap-y-2' role='group' aria-label='Series del gráfico'>
              {hasGoal && (
                <div className='flex items-center gap-1'>
                  <SeriesCheckbox
                    id='sales-series-goal'
                    label='Meta'
                    color={GOAL_COLOR}
                    dashed
                    checked={showGoal}
                    onChange={setShowGoal}
                  />
                  {block.goal_comparable === false && (
                    <InfoPopover tone='warning' label='Aviso sobre la meta'>
                      La meta no tiene sucursal: con filtro de sucursal no se puede comparar.
                    </InfoPopover>
                  )}
                </div>
              )}
              {hasCollections && (
                <SeriesCheckbox
                  id='sales-series-collections'
                  label='Cobros'
                  color={COLLECTIONS_COLOR}
                  checked={showCollections}
                  onChange={setShowCollections}
                />
              )}
              {hasPreviousYear && (
                <SeriesCheckbox
                  id='sales-series-previous-year'
                  label={previousYear}
                  color={CHART_COMPARE}
                  checked={showPreviousYear}
                  onChange={setShowPreviousYear}
                />
              )}
            </div>

            <MonthlyBarChart
              rows={rows}
              series={series}
              selectedMonth={selectedMonth}
              onToggleMonth={onToggleMonth}
              showLegend={false}
              formatValue={(value, key) =>
                formatChartAmount(value, currency, key === 'goal' ? 'Sin meta' : 'No transcurrido')
              }
              formatAxis={(value) => formatAmountCompact(value, currency)}
              tooltipExtra={(row) => {
                const month = block.months.find((item) => item.month_number === row.monthNumber)
                if (!month || month.is_future) return []
                return [{ label: 'Ventas', value: formatCount(month.sales_count) }]
              }}
            />

            {selected && (
              <ChartFilterChip
                label={selected.label}
                onClear={onClearMonth}
                reportHref={buildSalesLink({ month: selected.month_number })}
              />
            )}
          </div>
        )
      }}
    </BlockViewBody>
  )
}
