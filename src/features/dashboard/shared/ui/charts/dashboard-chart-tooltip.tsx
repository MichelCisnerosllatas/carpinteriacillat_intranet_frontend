'use client'

export type TooltipLine = {
  label: string
  /** Valor YA formateado; los null llegan con su texto ("Sin meta", "No transcurrido"). */
  value: string
  /** Color de la serie (cuadrito a la izquierda). */
  color?: string
}

type Props<T> = {
  // Recharts inyecta `active` y `payload` al clonar el elemento pasado en <Tooltip content>.
  active?: boolean
  payload?: ReadonlyArray<{ payload?: T }>
  /** Arma el contenido a partir de la fila completa del gráfico (incluye los null). */
  render: (row: T) => { title: string; lines: TooltipLine[] }
}

// Tooltip propio del dashboard: trabaja con la FILA completa (no solo con las series visibles),
// así puede mostrar "No transcurrido" o "Sin meta" en vez de omitir el dato o mostrar 0.
export function DashboardChartTooltip<T>({ active, payload, render }: Props<T>) {
  const row = payload?.[0]?.payload
  if (!active || !row) return null
  const { title, lines } = render(row)

  return (
    <div className='border-border/50 bg-background grid min-w-[10rem] gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl'>
      <p className='font-medium'>{title}</p>
      {lines.map((line) => (
        <div key={line.label} className='flex items-center gap-2'>
          {line.color && (
            <span
              className='h-2.5 w-2.5 shrink-0 rounded-[2px] bg-(--line-color)'
              style={{ ['--line-color' as string]: line.color }}
            />
          )}
          <span className='text-muted-foreground'>{line.label}</span>
          <span className='text-foreground ml-auto font-mono font-medium tabular-nums'>{line.value}</span>
        </div>
      ))}
    </div>
  )
}
