'use client'

import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { CHART_PRIMARY, type Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import {
  BEFORE_START_MESSAGE,
  hasVisiblePoints,
  parseAmount,
  toMonthlyRows,
} from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatAmountCompact, formatChartAmount, formatCount } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { MonthlyBarChart } from '@/features/dashboard/shared/ui/charts/monthly-bar-chart'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { ProformasMonthlyDto } from '../../model/proformas-summary.dto'

type Metric = 'count' | 'amount'

type Props = {
  view: BlockView<PageBlock<ProformasMonthlyDto>>
  onRetry: () => void
  currency: Currency
  selectedMonth: number | null
  onToggleMonth: (month: number) => void
  onClearMonth: () => void
}

// Gráfico PRINCIPAL del Resumen de proformas: proformas EMITIDAS por mes (cohorte por mes de
// emisión) con selector de métrica Cantidad / Importe cotizado. Tocar una barra filtra el mes de la
// barra global (recalcula KPI y estados): chip "<Mes> ✕" + "Ver reporte ↗".
export function ProformasMonthlyChart({ view, onRetry, currency, selectedMonth, onToggleMonth, onClearMonth }: Props) {
  const [metric, setMetric] = useState<Metric>('count')
  const buildProformasLink = useReportLinkBuilder('proformas')

  return (
    <DashboardWidgetCard
      title='Proformas emitidas por mes'
      description='Mes de emisión de la proforma (sin anuladas)'
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
      action={
        <div className='flex gap-1' role='group' aria-label='Métrica'>
          {(['count', 'amount'] as const).map((option) => (
            <Button
              key={option}
              type='button'
              size='sm'
              variant={metric === option ? 'secondary' : 'ghost'}
              aria-pressed={metric === option}
              onClick={() => setMetric(option)}
            >
              {option === 'count' ? 'Cantidad' : 'Importe'}
            </Button>
          ))}
        </div>
      }
      footer={selectedMonth === null ? <ReportLink href={buildProformasLink({ month: null })} label='Ver reporte de proformas' /> : undefined}
    >
      {(block) => {
        const rows = toMonthlyRows(block.months, (month) => ({
          value: metric === 'count' ? month.quoted_count : parseAmount(month.quoted_total),
        }))
        const selected = block.months.find((month) => month.month_number === selectedMonth)
        return (
          <>
            <MonthlyBarChart
              rows={rows}
              series={[{ key: 'value', label: metric === 'count' ? 'Proformas emitidas' : 'Importe cotizado', color: CHART_PRIMARY }]}
              selectedMonth={selectedMonth}
              onToggleMonth={onToggleMonth}
              allowDecimals={metric === 'amount'}
              formatValue={(value) =>
                metric === 'count'
                  ? value === null
                    ? 'No transcurrido'
                    : `${formatCount(value)} proformas`
                  : formatChartAmount(value, currency, 'No transcurrido')
              }
              formatAxis={(value) => (metric === 'count' ? formatCount(value) : formatAmountCompact(value, currency))}
              tooltipExtra={(row) => {
                const month = block.months.find((item) => item.month_number === row.monthNumber)
                if (!month || month.is_future) return []
                return metric === 'count'
                  ? [{ label: 'Importe cotizado', value: formatAmount(month.quoted_total, currency) }]
                  : [{ label: 'Proformas', value: formatCount(month.quoted_count) }]
              }}
            />
            {selected && (
              <ChartFilterChip
                label={selected.label}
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
