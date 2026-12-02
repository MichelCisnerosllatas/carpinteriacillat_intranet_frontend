'use client'

import { CHART_PRIMARY } from '@/shared/ui/dashboard'
import type { ContactMonthlyDto } from '../../model/customer-service-summary.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { BEFORE_START_MESSAGE, hasVisiblePoints, toMonthlyRows } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatCount } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { MonthlyBarChart } from '@/features/dashboard/shared/ui/charts/monthly-bar-chart'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Props = {
  view: BlockView<PageBlock<ContactMonthlyDto>>
  onRetry: () => void
  selectedMonth: number | null
  onToggleMonth: (month: number) => void
  onClearMonth: () => void
}

// Gráfico PRINCIPAL del Resumen de atención: solicitudes web recibidas por mes (fecha de Lima).
// Tocar una barra filtra el mes de la barra global: chip "<Mes> ✕" + "Ver reporte ↗" (mensajes del mes).
export function ContactMonthlyChart({ view, onRetry, selectedMonth, onToggleMonth, onClearMonth }: Props) {
  const buildMessagesLink = useReportLinkBuilder('mensajes')

  return (
    <DashboardWidgetCard
      title='Solicitudes por mes'
      description='Mensajes recibidos desde el sitio web'
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
      footer={() =>
        selectedMonth === null ? (
          <ReportLink href={buildMessagesLink({ month: null })} label='Ver reporte de mensajes' />
        ) : undefined
      }
    >
      {(block) => {
        const rows = toMonthlyRows(block.months, (month) => ({ count: month.count }))
        const selected = block.months.find((month) => month.month_number === selectedMonth)
        return (
          <>
            <MonthlyBarChart
              rows={rows}
              series={[{ key: 'count', label: 'Solicitudes', color: CHART_PRIMARY }]}
              selectedMonth={selectedMonth}
              onToggleMonth={onToggleMonth}
              allowDecimals={false}
              formatValue={(value) => (value === null ? 'No transcurrido' : `${formatCount(value)} solicitudes`)}
              formatAxis={(value) => formatCount(value)}
            />
            {selected && (
              <ChartFilterChip
                label={selected.label}
                onClear={onClearMonth}
                reportHref={buildMessagesLink({ month: selected.month_number })}
              />
            )}
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
