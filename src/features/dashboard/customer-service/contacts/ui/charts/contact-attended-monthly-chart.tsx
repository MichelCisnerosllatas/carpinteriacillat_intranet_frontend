'use client'

import { CHART_COMPARE, CHART_PRIMARY } from '@/shared/ui/dashboard'
import type { ContactAttendedMonthlyDto } from '../../model/contacts.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { BEFORE_START_MESSAGE, hasVisiblePoints, toMonthlyRows } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { MonthlyBarChart } from '@/features/dashboard/shared/ui/charts/monthly-bar-chart'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Props = {
  view: BlockView<PageBlock<ContactAttendedMonthlyDto>>
  onRetry: () => void
  selectedMonth: number | null
  onToggleMonth: (month: number) => void
  onClearMonth: () => void
}

// Gráfico PRINCIPAL de Mensajes: por mes, recibidos (amarillo) vs atendidos de ESA cohorte (azul).
// Cada mes es comparable consigo mismo (cohorte de recibidos con su estado actual). Tooltip con la
// tasa y su denominador (único lugar con valores). Tocar una barra filtra el mes de la barra global:
// chip "<Mes> ✕" + "Ver reporte ↗" (mensajes del mes).
export function ContactAttendedMonthlyChart({ view, onRetry, selectedMonth, onToggleMonth, onClearMonth }: Props) {
  const buildMessagesLink = useReportLinkBuilder('mensajes')

  return (
    <DashboardWidgetCard
      title='Recibidos vs atendidos por mes'
      description='Cohorte de mensajes recibidos cada mes'
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
      action={(block) => <FormulaHint meta={block.meta} field='attended_rate_pct' />}
    >
      {(block) => {
        const rows = toMonthlyRows(block.months, (month) => ({
          received: month.received_count,
          attended: month.attended_count,
        }))
        const selected = block.months.find((month) => month.month_number === selectedMonth)
        return (
          <>
            <MonthlyBarChart
              rows={rows}
              series={[
                { key: 'received', label: 'Recibidos', color: CHART_PRIMARY },
                { key: 'attended', label: 'Atendidos', color: CHART_COMPARE },
              ]}
              selectedMonth={selectedMonth}
              onToggleMonth={onToggleMonth}
              allowDecimals={false}
              formatValue={(value) => (value === null ? 'No transcurrido' : `${formatCount(value)} mensajes`)}
              formatAxis={(value) => formatCount(value)}
              tooltipExtra={(row) => {
                const month = block.months.find((item) => item.month_number === row.monthNumber)
                if (!month || month.is_future) return []
                return [
                  {
                    label: 'Atención',
                    value: `${formatPct(month.attended_rate_pct, 'Sin mensajes')} (${formatCount(month.attended_count)} de ${formatCount(month.received_count)})`,
                  },
                ]
              }}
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
