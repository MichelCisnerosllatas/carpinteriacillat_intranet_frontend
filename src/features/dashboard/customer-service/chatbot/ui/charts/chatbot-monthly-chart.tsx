'use client'

import { CHART_PRIMARY } from '@/shared/ui/dashboard'
import type { ChatbotMonthlyDto } from '../../model/chatbot.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { BEFORE_START_MESSAGE, hasVisiblePoints, toMonthlyRows } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatCount } from '@/features/dashboard/shared/lib/formatters'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { MonthlyBarChart } from '@/features/dashboard/shared/ui/charts/monthly-bar-chart'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Props = {
  view: BlockView<PageBlock<ChatbotMonthlyDto>>
  onRetry: () => void
  selectedMonth: number | null
  onToggleMonth: (month: number) => void
  onClearMonth: () => void
}

// Gráfico PRINCIPAL del chatbot: conversaciones INICIADAS por mes. Tocar una barra filtra el mes de la
// barra global (chip "<Mes> ✕"). No hay reporte de chatbot: no se ofrece ↗ (no se inventa un destino).
export function ChatbotMonthlyChart({ view, onRetry, selectedMonth, onToggleMonth, onClearMonth }: Props) {
  return (
    <DashboardWidgetCard
      title='Conversaciones iniciadas por mes'
      description='Conversaciones del chatbot del sitio web'
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
    >
      {(block) => {
        const rows = toMonthlyRows(block.months, (month) => ({ started: month.started_count }))
        const selected = block.months.find((month) => month.month_number === selectedMonth)
        return (
          <>
            <MonthlyBarChart
              rows={rows}
              series={[{ key: 'started', label: 'Conversaciones iniciadas', color: CHART_PRIMARY }]}
              selectedMonth={selectedMonth}
              onToggleMonth={onToggleMonth}
              allowDecimals={false}
              formatValue={(value) => (value === null ? 'No transcurrido' : `${formatCount(value)} conversaciones`)}
              formatAxis={(value) => formatCount(value)}
            />
            {selected && <ChartFilterChip label={selected.label} onClear={onClearMonth} />}
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
