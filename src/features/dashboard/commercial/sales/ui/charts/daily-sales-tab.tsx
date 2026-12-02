'use client'

import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/shared/ui/chart'
import { CHART_PRIMARY, type Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { BEFORE_START_MESSAGE, hasVisiblePoints } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmountCompact, formatChartAmount, formatCount, formatDate } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { useDashboardFiltersStore } from '@/features/dashboard/shared/stores/useDashboardFiltersStore'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { DashboardChartTooltip } from '@/features/dashboard/shared/ui/charts/dashboard-chart-tooltip'
import { BlockViewBody } from '@/features/dashboard/shared/ui/states/block-view-body'
import { mapDailySalesRows, type DailySalesRow } from '../../lib/daily-sales-rows'
import type { DailySalesDto } from '../../model/sales.dto'

type Props = {
  /** Bloque diario del mes elegido o, sin mes, del mes de la fecha de corte (useDailySalesView). */
  view: BlockView<PageBlock<DailySalesDto>>
  onRetry: () => void
  currency: Currency
}

const config: ChartConfig = { sales: { label: 'Vendido', color: CHART_PRIMARY } }

// Pestaña "Por día" del Flujo de ventas: días del mes elegido o del mes actual (sin clic previo).
// Tocar una barra filtra ese DÍA en la barra global (y su mes, si todavía no había mes elegido):
// chip "<Fecha> ✕" + "Ver reporte ↗". Los valores solo están en el tooltip.
export function DailySalesTab({ view, onRetry, currency }: Props) {
  const filterMonth = useDashboardFiltersStore((state) => state.month)
  const filterDay = useDashboardFiltersStore((state) => state.day)
  const setMonth = useDashboardFiltersStore((state) => state.setMonth)
  const setDay = useDashboardFiltersStore((state) => state.setDay)
  const buildSalesLink = useReportLinkBuilder('ventas')

  return (
    <BlockViewBody
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => !hasVisiblePoints(block.days)}
      emptyMessage={BEFORE_START_MESSAGE}
    >
      {(block) => {
        const rows = mapDailySalesRows(block.days)
        // El día elegido solo cuenta si es de ESTE mes.
        const selectedDay = filterMonth === block.month ? filterDay : null
        const selected = rows.find((row) => row.day === selectedDay)

        // Elegir (o quitar) un día. Sin mes elegido, primero se elige el mes del gráfico.
        const toggleDay = (day: number) => {
          if (filterMonth !== block.month) setMonth(block.month)
          setDay(selectedDay === day ? null : day)
        }

        return (
          <div className='flex min-w-0 flex-col gap-2'>
            <p className='text-muted-foreground text-sm font-medium'>{block.month_label}</p>
            <ChartContainer config={config} className='aspect-auto h-[300px] w-full'>
              <BarChart data={rows} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray='3 3' strokeOpacity={0.5} />
                <XAxis dataKey='day' tickLine={false} axisLine={false} tickMargin={8} interval='preserveStartEnd' />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={68}
                  tickFormatter={(value: number) => formatAmountCompact(value, currency)}
                />
                <ChartTooltip
                  cursor={{ fillOpacity: 0.4 }}
                  content={
                    <DashboardChartTooltip<DailySalesRow>
                      render={(row) => ({
                        title: formatDate(row.date),
                        lines: row.isFuture
                          ? [{ label: 'Vendido', color: CHART_PRIMARY, value: 'No transcurrido' }]
                          : [
                              { label: 'Vendido', color: CHART_PRIMARY, value: formatChartAmount(row.sales, currency) },
                              { label: 'Ventas', value: formatCount(row.salesCount) },
                            ],
                      })}
                    />
                  }
                />
                <Bar
                  dataKey='sales'
                  fill='var(--color-sales)'
                  radius={[3, 3, 0, 0]}
                  maxBarSize={24}
                  className='cursor-pointer'
                  onClick={(_data: unknown, index: number) => {
                    const row = rows[index]
                    if (row && !row.isFuture) toggleDay(row.day)
                  }}
                >
                  {rows.map((row) => (
                    <Cell key={row.day} fillOpacity={selectedDay === null || selectedDay === row.day ? 1 : 0.4} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>

            {selected && (
              <ChartFilterChip
                label={formatDate(selected.date)}
                onClear={() => setDay(null)}
                reportHref={buildSalesLink({ range: { dateFrom: selected.date, dateTo: selected.date } })}
              />
            )}
          </div>
        )
      }}
    </BlockViewBody>
  )
}
