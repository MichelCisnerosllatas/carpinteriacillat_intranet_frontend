'use client'

import { CHART_COMPARE, CHART_PRIMARY, CHART_THIRD } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { BEFORE_START_MESSAGE, hasVisiblePoints, toMonthlyRows } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatCount } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { MonthlyBarChart } from '@/features/dashboard/shared/ui/charts/monthly-bar-chart'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { CustomersMonthlyDto } from '../../model/customers.dto'

type Props = {
  view: BlockView<PageBlock<CustomersMonthlyDto>>
  onRetry: () => void
  selectedMonth: number | null
  onToggleMonth: (month: number) => void
  onClearMonth: () => void
}

// Gráfico PRINCIPAL de Clientes: por mes, compradores distintos (amarillo), nuevos (azul) y
// recurrentes (verde). La suma de los meses NO es el total del año (un cliente compra en varios
// meses). Tocar una barra filtra el mes de la barra global (chip "<Mes> ✕" + "Ver reporte ↗" = ventas por
// cliente del mes). Los valores solo están en el tooltip.
export function CustomersMonthlyChart({ view, onRetry, selectedMonth, onToggleMonth, onClearMonth }: Props) {
  const buildClientsLink = useReportLinkBuilder('clientes')

  return (
    <DashboardWidgetCard
      title='Compradores por mes'
      description={(block) => block.note}
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
    >
      {(block) => {
        const rows = toMonthlyRows(block.months, (month) => ({
          buyers: month.buyers_count,
          new: month.new_count,
          recurring: month.recurring_count,
        }))
        const selected = block.months.find((month) => month.month_number === selectedMonth)
        return (
          <>
            <MonthlyBarChart
              rows={rows}
              series={[
                { key: 'buyers', label: 'Compradores distintos', color: CHART_PRIMARY },
                { key: 'new', label: 'Nuevos', color: CHART_COMPARE },
                { key: 'recurring', label: 'Recurrentes', color: CHART_THIRD },
              ]}
              selectedMonth={selectedMonth}
              onToggleMonth={onToggleMonth}
              allowDecimals={false}
              formatValue={(value) => (value === null ? 'No transcurrido' : `${formatCount(value)} clientes`)}
              formatAxis={(value) => formatCount(value)}
            />
            {selected && (
              <ChartFilterChip
                label={selected.label}
                onClear={onClearMonth}
                reportHref={buildClientsLink({ month: selected.month_number })}
              />
            )}
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
