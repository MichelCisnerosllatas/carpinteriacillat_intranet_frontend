'use client'

import { useRef, useState } from 'react'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { cn } from '@/shared/lib/utils'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/shared/ui/chart'
import { ChartLegendToggle } from './chart-legend-toggle'
import { DashboardChartTooltip, type TooltipLine } from './dashboard-chart-tooltip'
import type { MonthlyRow, MonthlySeries } from './monthly-bar-chart'

type Props = {
  rows: MonthlyRow[]
  /** 1 a 5 series (productos, vendedores). Los colores siguen a la entidad, no al ranking. */
  series: MonthlySeries[]
  /** Serie resaltada (línea más gruesa); las demás se atenúan. */
  selectedKey?: string | null
  selectedMonth?: number | null
  /** Clic en un PUNTO de una serie: (mes, serie). Un clic fuera de los puntos no hace nada. */
  onSelectPoint?: (monthNumber: number, seriesKey: string) => void
  formatValue: (value: number | null, seriesKey: string) => string
  formatAxis: (value: number) => string
  tooltipExtra?: (row: MonthlyRow) => TooltipLine[]
  size?: 'main' | 'secondary'
}

const HEIGHT = { main: 'h-[340px]', secondary: 'h-[300px]' }

// Evolución mensual de 1–5 series en líneas (productos, vendedores, tasas). Puntos seleccionables,
// tooltip por mes con todas las series (incluidos los null = "No transcurrido") y leyenda clicable.
// El clic en un punto llega primero por activeDot y luego por el gráfico (que informa el mes).
export function MonthlyLineChart({
  rows,
  series,
  selectedKey = null,
  selectedMonth = null,
  onSelectPoint,
  formatValue,
  formatAxis,
  tooltipExtra,
  size = 'main',
}: Props) {
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([])
  // Serie del punto tocado (activeDot.onClick se dispara ANTES que el onClick del gráfico).
  const clickedSeries = useRef<string | null>(null)

  const config: ChartConfig = Object.fromEntries(series.map((item) => [item.key, { label: item.label, color: item.color }]))
  const data = rows.map((row) => ({ monthNumber: row.monthNumber, label: row.label, isFuture: row.isFuture, ...row.values }))
  const toggleSeries = (key: string) =>
    setHiddenKeys((keys) => (keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key]))

  const handleChartClick = (index: number | undefined) => {
    const seriesKey = clickedSeries.current
    clickedSeries.current = null
    const row = index === undefined ? undefined : rows[index]
    // Solo cuenta si se tocó un punto (seriesKey) de un mes transcurrido.
    if (!seriesKey || !row || row.isFuture || !onSelectPoint) return
    onSelectPoint(row.monthNumber, seriesKey)
  }

  return (
    <div className='flex min-w-0 flex-col gap-2'>
      <ChartContainer config={config} className={cn('aspect-auto w-full', HEIGHT[size])}>
        <LineChart
          data={data}
          margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
          onClick={(state) => handleChartClick(state?.activeTooltipIndex)}
        >
          <CartesianGrid vertical={false} strokeDasharray='3 3' strokeOpacity={0.5} />
          <XAxis
            dataKey='label'
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            interval={0}
            tickFormatter={(value: string) => value.slice(0, 3)}
          />
          <YAxis tickLine={false} axisLine={false} width={68} tickFormatter={(value: number) => formatAxis(value)} />
          <ChartTooltip
            content={
              <DashboardChartTooltip<{ monthNumber: number; label: string }>
                render={(row) => {
                  const source = rows.find((item) => item.monthNumber === row.monthNumber)
                  return {
                    title: row.label,
                    lines: [
                      ...series
                        .filter((item) => !hiddenKeys.includes(item.key))
                        .map((item) => ({
                          label: item.label,
                          color: item.color,
                          value: source?.isFuture ? 'No transcurrido' : formatValue(source?.values[item.key] ?? null, item.key),
                        })),
                      ...(source && tooltipExtra ? tooltipExtra(source) : []),
                    ],
                  }
                }}
              />
            }
          />
          {series.map((item) =>
            hiddenKeys.includes(item.key) ? null : (
              <Line
                key={item.key}
                dataKey={item.key}
                type='monotone'
                stroke={`var(--color-${item.key})`}
                strokeWidth={selectedKey === item.key ? 3 : 2}
                strokeOpacity={selectedKey === null || selectedKey === item.key ? 1 : 0.45}
                dot={{ r: 3, strokeWidth: 2, fill: 'var(--card)' }}
                activeDot={{
                  r: 6,
                  className: onSelectPoint ? 'cursor-pointer' : undefined,
                  onClick: () => {
                    clickedSeries.current = item.key
                  },
                }}
                connectNulls={false}
              />
            )
          )}
        </LineChart>
      </ChartContainer>
      {series.length > 1 && <ChartLegendToggle items={series} hiddenKeys={hiddenKeys} onToggle={toggleSeries} />}
      {selectedMonth !== null && (
        <p className='sr-only' aria-live='polite'>
          Mes seleccionado: {rows.find((row) => row.monthNumber === selectedMonth)?.label}
        </p>
      )}
    </div>
  )
}
