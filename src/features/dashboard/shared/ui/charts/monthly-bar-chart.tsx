'use client'

import { useState } from 'react'
import { Bar, CartesianGrid, Cell, ComposedChart, Line, XAxis, YAxis } from 'recharts'
import { cn } from '@/shared/lib/utils'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/shared/ui/chart'
import { ChartLegendToggle } from './chart-legend-toggle'
import { DashboardChartTooltip, type TooltipLine } from './dashboard-chart-tooltip'

/** Una fila por mes. `values[serie]` null = mes futuro o sin dato (NUNCA 0). */
export type MonthlyRow = {
  monthNumber: number
  label: string
  isFuture: boolean
  values: Record<string, number | null>
}

export type MonthlySeries = {
  key: string
  label: string
  /** Color CSS (ej. CHART_PRIMARY = var(--chart-1)). */
  color: string
  /** 'bar' (por defecto) o 'line' (ej. la meta sobre las barras de vendido). */
  type?: 'bar' | 'line'
  /** Línea punteada (meta). */
  dashed?: boolean
}

type Props = {
  /** Filas YA sin los meses anteriores al primer registro (toMonthlyRows las recorta). */
  rows: MonthlyRow[]
  series: MonthlySeries[]
  /** Mes seleccionado en la barra global (null = todo el año). Se resalta y el resto se atenúa. */
  selectedMonth: number | null
  /** Clic en una barra: cambia el mes de la barra global (o lo quita). Sin esto no es seleccionable. */
  onToggleMonth?: (month: number) => void
  /** Valor de una serie ya formateado (tooltip). */
  formatValue: (value: number | null, seriesKey: string) => string
  /** Etiqueta del eje Y ("S/ 12 mil", "40"). */
  formatAxis: (value: number) => string
  /** Líneas extra del tooltip (ej. cantidad de ventas, meta, tasa con su denominador). */
  tooltipExtra?: (row: MonthlyRow) => TooltipLine[]
  /** 'main' = gráfico principal (340 px); 'secondary' = grilla de 2 columnas (300 px). */
  size?: 'main' | 'secondary'
  allowDecimals?: boolean
  /** false = sin leyenda propia (ej. Resumen de ventas usa casillas para elegir las series). */
  showLegend?: boolean
}

const HEIGHT = { main: 'h-[340px]', secondary: 'h-[300px]' }

// Gráfico mensual VERTICAL (spec V4 §4.1): barras con extremos redondeados, guías suaves, mes
// elegido resaltado y el resto atenuado, meses futuros en null ("No transcurrido" en el tooltip).
// Empieza en el primer mes con datos (V5 §3). Leyenda clicable para ocultar series.
// No tiene selector de mes propio (V5 §5): el mes se elige en la barra global o tocando una barra.
// Solo el clic sobre una BARRA selecciona (Bar.onClick de Recharts 2.15: (data, index)).
export function MonthlyBarChart({
  rows,
  series,
  selectedMonth,
  onToggleMonth,
  formatValue,
  formatAxis,
  tooltipExtra,
  size = 'main',
  allowDecimals = true,
  showLegend = true,
}: Props) {
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([])
  const visibleSeries = series.filter((item) => !hiddenKeys.includes(item.key))
  const barCount = visibleSeries.filter((item) => item.type !== 'line').length
  const isSelectable = Boolean(onToggleMonth)

  const config: ChartConfig = Object.fromEntries(series.map((item) => [item.key, { label: item.label, color: item.color }]))
  // Recharts necesita las series "aplanadas" en la fila: { label, sales: 1200, goal: null, ... }.
  const data = rows.map((row) => ({ monthNumber: row.monthNumber, label: row.label, isFuture: row.isFuture, ...row.values }))

  const toggleSeries = (key: string) =>
    setHiddenKeys((keys) => (keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key]))

  const handleBarClick = (index: number) => {
    const row = rows[index]
    // Un mes futuro no se puede elegir (el backend respondería 422).
    if (row && !row.isFuture && onToggleMonth) onToggleMonth(row.monthNumber)
  }

  // Con un mes elegido los demás se atenúan (0.4), sin desaparecer.
  const opacityFor = (monthNumber: number) => (selectedMonth === null || selectedMonth === monthNumber ? 1 : 0.4)

  return (
    <div className='flex min-w-0 flex-col gap-2'>
      <ChartContainer config={config} className={cn('aspect-auto w-full', HEIGHT[size])}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: 4, bottom: 0 }} barGap={2} barCategoryGap='20%'>
          <CartesianGrid vertical={false} strokeDasharray='3 3' strokeOpacity={0.5} />
          <XAxis
            dataKey='label'
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            interval={0}
            // "Ene 2026" → "Ene" (el año está en la barra de filtros; el tooltip muestra la etiqueta completa).
            tickFormatter={(value: string) => value.slice(0, 3)}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={68}
            allowDecimals={allowDecimals}
            tickFormatter={(value: number) => formatAxis(value)}
          />
          <ChartTooltip
            cursor={{ fillOpacity: 0.4 }}
            content={
              <DashboardChartTooltip<{ monthNumber: number; label: string; isFuture: boolean }>
                render={(row) => {
                  const source = rows.find((item) => item.monthNumber === row.monthNumber)
                  return {
                    title: row.label,
                    lines: [
                      ...visibleSeries.map((item) => ({
                        label: item.label,
                        color: item.color,
                        value:
                          row.isFuture && item.type !== 'line'
                            ? 'No transcurrido'
                            : formatValue(source?.values[item.key] ?? null, item.key),
                      })),
                      ...(source && tooltipExtra ? tooltipExtra(source) : []),
                    ],
                  }
                }}
              />
            }
          />
          {visibleSeries.map((item) =>
            item.type === 'line' ? (
              <Line
                key={item.key}
                dataKey={item.key}
                type='monotone'
                stroke={`var(--color-${item.key})`}
                strokeWidth={2}
                strokeDasharray={item.dashed ? '6 4' : undefined}
                dot={{ r: 3, strokeWidth: 2, fill: 'var(--card)' }}
                activeDot={{ r: 5 }}
                connectNulls={false}
              />
            ) : (
              <Bar
                key={item.key}
                dataKey={item.key}
                fill={`var(--color-${item.key})`}
                radius={[4, 4, 0, 0]}
                maxBarSize={barCount > 1 ? 22 : 36}
                className={isSelectable ? 'cursor-pointer' : undefined}
                onClick={isSelectable ? (_data: unknown, index: number) => handleBarClick(index) : undefined}
              >
                {rows.map((row) => (
                  <Cell key={row.monthNumber} fillOpacity={opacityFor(row.monthNumber)} />
                ))}
              </Bar>
            )
          )}
        </ComposedChart>
      </ChartContainer>

      {showLegend && series.length > 1 && <ChartLegendToggle items={series} hiddenKeys={hiddenKeys} onToggle={toggleSeries} />}
    </div>
  )
}
