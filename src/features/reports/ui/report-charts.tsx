'use client'

import { ChartCard, type Currency } from '@/shared/ui/dashboard'
import { cn } from '@/shared/lib/utils'
import { getChartFilterTarget } from '../lib/chart-filter'
import { chartHasData } from '../lib/chart-has-data'
import type { ReportChartDto, ReportKey } from '../model/report.dto'
import { ReportChart } from './report-chart'
import { ReportChartFilterChips } from './report-chart-filter-chips'

type Props = {
  report: ReportKey
  charts: ReportChartDto[]
  currency: Currency
}

// Pinta los gráficos que manda el backend. Los que vienen vacíos NO se pintan; si no queda
// ninguno, no se muestra la sección. Los "Top 10" ya vienen de la lista completa (no de la
// página actual de la tabla).
export function ReportCharts({ report, charts, currency }: Props) {
  const visible = charts.filter(chartHasData)
  if (visible.length === 0) return null

  return (
    <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
      {visible.map((chart) => {
        const filterTarget = getChartFilterTarget(report, chart)
        return (
          <ChartCard
            key={chart.key}
            title={chart.title}
            description={chart.subtitle ?? undefined}
            // Las líneas (evolución por día) necesitan todo el ancho para leerse bien.
            className={cn(chart.type === 'line' && 'lg:col-span-2')}
            footer={filterTarget ? <ReportChartFilterChips target={filterTarget} /> : undefined}
          >
            <ReportChart chart={chart} currency={currency} />
          </ChartCard>
        )
      })}
    </div>
  )
}
