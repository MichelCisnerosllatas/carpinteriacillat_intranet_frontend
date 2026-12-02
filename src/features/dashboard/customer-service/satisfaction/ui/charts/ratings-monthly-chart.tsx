'use client'

import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { CHART_COMPARE, CHART_PRIMARY, formatNumber } from '@/shared/ui/dashboard'
import type { RatingsMonthlyDto } from '../../model/satisfaction.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { BEFORE_START_MESSAGE, hasVisiblePoints, toMonthlyRows } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatCount } from '@/features/dashboard/shared/lib/formatters'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { MonthlyBarChart } from '@/features/dashboard/shared/ui/charts/monthly-bar-chart'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Metric = 'average' | 'count'

type Props = {
  view: BlockView<PageBlock<RatingsMonthlyDto>>
  onRetry: () => void
  selectedMonth: number | null
  onToggleMonth: (month: number) => void
  onClearMonth: () => void
}

// Evolución mensual de la valoración y del volumen de opiniones. Son escalas distintas: en vez de
// dos ejes se usa un SELECTOR de métrica (Valoración media / Opiniones). Un mes sin opiniones no
// tiene promedio (vacío), nunca 0 estrellas. Tocar una barra filtra el mes de la barra global (chip
// "<Mes> ✕"; no hay reporte de testimonios).
export function RatingsMonthlyChart({ view, onRetry, selectedMonth, onToggleMonth, onClearMonth }: Props) {
  const [metric, setMetric] = useState<Metric>('average')

  return (
    <DashboardWidgetCard
      title='Valoración por mes'
      description={(block) => `Escala 1–${block.scale}`}
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
      action={
        <div className='flex gap-1' role='group' aria-label='Métrica'>
          {(['average', 'count'] as const).map((option) => (
            <Button
              key={option}
              type='button'
              size='sm'
              variant={metric === option ? 'secondary' : 'ghost'}
              aria-pressed={metric === option}
              onClick={() => setMetric(option)}
            >
              {option === 'average' ? 'Valoración media' : 'Opiniones'}
            </Button>
          ))}
        </div>
      }
    >
      {(block) => {
        const rows = toMonthlyRows(block.months, (month) => ({ value: metric === 'average' ? month.average : month.count }))
        const selected = block.months.find((month) => month.month_number === selectedMonth)
        return (
          <>
            <MonthlyBarChart
              size='secondary'
              rows={rows}
              series={[
                {
                  key: 'value',
                  label: metric === 'average' ? 'Valoración media' : 'Opiniones',
                  color: metric === 'average' ? CHART_PRIMARY : CHART_COMPARE,
                },
              ]}
              selectedMonth={selectedMonth}
              onToggleMonth={onToggleMonth}
              allowDecimals={metric === 'average'}
              formatValue={(value) =>
                value === null
                  ? metric === 'average'
                    ? 'Sin opiniones'
                    : 'No transcurrido'
                  : metric === 'average'
                    ? `${formatNumber(value, 1)} / ${block.scale}`
                    : `${formatCount(value)} opiniones`
              }
              formatAxis={(value) => (metric === 'average' ? formatNumber(value, 1) : formatCount(value))}
              tooltipExtra={(row) => {
                const month = block.months.find((item) => item.month_number === row.monthNumber)
                if (!month || month.is_future || metric === 'count') return []
                return [{ label: 'Opiniones (N)', value: formatCount(month.count) }]
              }}
            />
            {selected && <ChartFilterChip label={selected.label} onClear={onClearMonth} />}
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
