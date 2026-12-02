'use client'

import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/shared/ui/chart'
import { CHART_PRIMARY, CHART_THIRD, type Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { parseMonthKey } from '@/features/dashboard/shared/lib/calendar'
import { dropBeforeStart, hasVisiblePoints, parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmountCompact, formatChartAmount } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { useDashboardFiltersStore } from '@/features/dashboard/shared/stores/useDashboardFiltersStore'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { DashboardChartTooltip } from '@/features/dashboard/shared/ui/charts/dashboard-chart-tooltip'
import { BlockViewBody } from '@/features/dashboard/shared/ui/states/block-view-body'
import { describeMonthChange, type GrowthTone } from '../../lib/growth'
import type { SalesGrowthDto } from '../../model/sales.dto'

type Props = {
  view: BlockView<PageBlock<SalesGrowthDto>>
  onRetry: () => void
  currency: Currency
}

/** Una barra = un mes: cuánto más (verde ▲) o menos (rojo ▼) vendió que el mes anterior. */
type GrowthRow = {
  /** "YYYY-MM" */
  month: string
  label: string
  /** Vendido en el mes (para el tooltip). */
  total: number | null
  /** Diferencia en soles contra el mes anterior (null = primer mes: sin barra). */
  difference: number | null
  tone: GrowthTone
  /** "▲ S/ 1,829.60 (+20.0 %) vs Nov 2026", "Primer mes con ventas"... */
  text: string
}

const config: ChartConfig = { difference: { label: 'Diferencia', color: CHART_PRIMARY } }

/** Verde si sube, rojo si baja (siempre acompañado de ▲ / ▼ en el tooltip). */
const BAR_COLOR: Record<GrowthTone, string> = {
  up: CHART_THIRD,
  down: 'var(--destructive)',
  flat: 'var(--muted-foreground)',
  none: 'var(--muted-foreground)',
}

// "Abr 2026" → "Abr 26": la serie puede cruzar de año (va del primer registro al mes de corte).
const shortLabel = (label: string) => `${label.slice(0, 3)} ${label.slice(-2)}`

// Pestaña "Crecimiento" del Flujo de ventas: por mes, cuántos soles más o menos se vendió que el mes
// anterior (barras verdes ▲ / rojas ▼). El tooltip trae los soles y el % (solo si el backend lo manda).
// Tocar una barra filtra ese mes (y su año) en la barra global: chip "<Mes> ✕" + "Ver reporte ↗".
export function SalesGrowthTab({ view, onRetry, currency }: Props) {
  const year = useDashboardFiltersStore((state) => state.year)
  const month = useDashboardFiltersStore((state) => state.month)
  const setYear = useDashboardFiltersStore((state) => state.setYear)
  const clearSelection = useDashboardFiltersStore((state) => state.clearSelection)
  const buildSalesLink = useReportLinkBuilder('ventas')
  const selectedKey = month === null ? null : `${year}-${String(month).padStart(2, '0')}`

  // Elegir (o quitar) un mes en la barra global (si es de otro año, también cambia el año).
  const toggleMonth = (monthKey: string) => {
    if (monthKey === selectedKey) {
      clearSelection()
      return
    }
    const target = parseMonthKey(monthKey)
    setYear(target.year, target.month)
  }

  return (
    <BlockViewBody
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => !hasVisiblePoints(block.monthly)}
      emptyMessage='Todavía no hay meses con ventas.'
    >
      {(block) => {
        const points = dropBeforeStart(block.monthly)
        const rows: GrowthRow[] = points.map((point, index) => {
          const change = describeMonthChange(point, points[index - 1]?.label ?? null, currency)
          return {
            month: point.month,
            label: point.label,
            total: parseAmount(point.total),
            difference: parseAmount(point.difference),
            tone: change.tone,
            text: change.text,
          }
        })
        const selected = rows.find((row) => row.month === selectedKey)

        return (
          <div className='flex min-w-0 flex-col gap-2'>
            <ChartContainer config={config} className='aspect-auto h-[300px] w-full'>
              <BarChart data={rows} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray='3 3' strokeOpacity={0.5} />
                <XAxis
                  dataKey='label'
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  interval='preserveStartEnd'
                  tickFormatter={(value: string) => shortLabel(value)}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={68}
                  tickFormatter={(value: number) => formatAmountCompact(value, currency)}
                />
                <ReferenceLine y={0} strokeOpacity={0.6} />
                <ChartTooltip
                  cursor={{ fillOpacity: 0.4 }}
                  content={
                    <DashboardChartTooltip<GrowthRow>
                      render={(row) => ({
                        title: row.label,
                        lines: [
                          { label: 'Vendido', value: formatChartAmount(row.total, currency) },
                          { label: 'Cambio', color: BAR_COLOR[row.tone], value: row.text },
                        ],
                      })}
                    />
                  }
                />
                <Bar
                  dataKey='difference'
                  radius={[4, 4, 4, 4]}
                  maxBarSize={36}
                  className='cursor-pointer'
                  onClick={(_data: unknown, index: number) => {
                    const row = rows[index]
                    if (row) toggleMonth(row.month)
                  }}
                >
                  {rows.map((row) => (
                    <Cell
                      key={row.month}
                      fill={BAR_COLOR[row.tone]}
                      fillOpacity={selectedKey === null || selectedKey === row.month ? 1 : 0.4}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>

            {selected && (
              <ChartFilterChip
                label={selected.label}
                onClear={clearSelection}
                reportHref={buildSalesLink({ month: parseMonthKey(selected.month).month })}
              />
            )}
          </div>
        )
      }}
    </BlockViewBody>
  )
}
