'use client'

import { Cell, Label, Pie, PieChart } from 'recharts'
import { cn } from '@/shared/lib/utils'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/shared/ui/chart'
import { chartColor } from '@/shared/ui/dashboard'
import { DonutLegendContent } from './donut-legend-content'

export type DonutSegment = {
  id: string
  label: string
  /** Valor que define el tamaño del segmento (ej. cantidad). */
  value: number
  /** Texto de la leyenda/tooltip ya formateado (ej. "10 proformas · 20 % del total"). */
  detail: string
}

type Props = {
  segments: DonutSegment[]
  selectedId?: string | null
  /** Sin esto la dona NO es seleccionable (no hay reporte al que llevar): sin cursor de mano. */
  onSelect?: (id: string | null) => void
  centerValue: string
  centerLabel: string
  ariaLabel: string
}

// Dona con segmentos (Pie.onClick de Recharts 2.15: (data, index, event)). Regla de clic V6 §3:
// con `onSelect`, tocar un segmento lo FILTRA (quien llama muestra el chip + "Ver reporte ↗") y la
// leyenda es una lista de botones (alternativa por teclado al clic sobre el SVG).
// Sin `onSelect` nada es clickeable. Los porcentajes vienen del backend; aquí no se recalculan.
export function SelectableDonutChart({
  segments,
  selectedId = null,
  onSelect,
  centerValue,
  centerLabel,
  ariaLabel,
}: Props) {
  const isSelectable = onSelect !== undefined
  const config: ChartConfig = Object.fromEntries(
    segments.map((segment, index) => [`s${index}`, { label: segment.label, color: chartColor(index) }])
  )
  // Los segmentos en 0 no se dibujan, pero siguen en la leyenda (el 0 también es información).
  const drawn = segments
    .map((segment, index) => ({ ...segment, key: `s${index}`, fill: chartColor(index) }))
    .filter((segment) => segment.value > 0)

  const toggle = (id: string) => onSelect?.(selectedId === id ? null : id)

  return (
    <div className='flex flex-col gap-3'>
      <ChartContainer config={config} className='mx-auto aspect-square max-h-[240px] w-full'>
        <PieChart>
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                hideLabel
                formatter={(_value, _name, item) => {
                  const segment = drawn.find((entry) => entry.key === item?.payload?.key)
                  return segment ? `${segment.label}: ${segment.detail}` : null
                }}
              />
            }
          />
          <Pie
            data={drawn}
            dataKey='value'
            nameKey='label'
            innerRadius='58%'
            outerRadius='85%'
            paddingAngle={drawn.length > 1 ? 2 : 0}
            stroke='var(--card)'
            strokeWidth={2}
            className={isSelectable ? 'cursor-pointer' : undefined}
            onClick={
              isSelectable
                ? (_data, index) => {
                    const segment = drawn[index]
                    if (segment) toggle(segment.id)
                  }
                : undefined
            }
          >
            {drawn.map((segment) => (
              <Cell
                key={segment.key}
                fill={segment.fill}
                // Con una selección activa, el resto se atenúa para resaltar el elegido.
                fillOpacity={selectedId === null || selectedId === segment.id ? 1 : 0.35}
              />
            ))}
            <Label
              content={({ viewBox }) => {
                if (!viewBox || !('cx' in viewBox) || !('cy' in viewBox)) return null
                const cx = Number(viewBox.cx)
                const cy = Number(viewBox.cy)
                return (
                  <text x={cx} y={cy} textAnchor='middle' dominantBaseline='middle'>
                    <tspan x={cx} y={cy - 6} className='fill-foreground text-xl font-bold'>
                      {centerValue}
                    </tspan>
                    <tspan x={cx} y={cy + 14} className='fill-muted-foreground text-xs'>
                      {centerLabel}
                    </tspan>
                  </text>
                )
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>

      <ul className='flex flex-col gap-1' aria-label={ariaLabel}>
        {segments.map((segment, index) => {
          const isSelected = selectedId === segment.id
          return (
            <li key={segment.id}>
              {isSelectable ? (
                <button
                  type='button'
                  aria-pressed={isSelected}
                  onClick={() => toggle(segment.id)}
                  className={cn(
                    'hover:bg-muted/60 focus-visible:ring-ring flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm outline-none focus-visible:ring-2',
                    isSelected && 'bg-muted ring-primary/40 ring-1'
                  )}
                >
                  <DonutLegendContent label={segment.label} detail={segment.detail} color={chartColor(index)} />
                </button>
              ) : (
                <div className='flex w-full items-center gap-2 px-2 py-1 text-sm'>
                  <DonutLegendContent label={segment.label} detail={segment.detail} color={chartColor(index)} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
