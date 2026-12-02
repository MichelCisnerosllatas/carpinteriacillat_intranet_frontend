'use client'

import { cn } from '@/shared/lib/utils'

export type LegendToggleItem = {
  key: string
  label: string
  /** Color CSS de la serie (ej. var(--chart-1)). */
  color: string
  /** Serie con línea punteada (ej. la meta). */
  dashed?: boolean
}

type Props = {
  items: LegendToggleItem[]
  hiddenKeys: string[]
  onToggle: (key: string) => void
}

// Leyenda clicable: cada serie es un botón que la oculta o la muestra (aria-pressed).
// Ocultar una serie NO recalcula porcentajes: solo cambia lo que se dibuja.
export function ChartLegendToggle({ items, hiddenKeys, onToggle }: Props) {
  return (
    <div className='flex flex-wrap items-center justify-center gap-2 pt-2' role='group' aria-label='Series del gráfico'>
      {items.map((item) => {
        const isVisible = !hiddenKeys.includes(item.key)
        return (
          <button
            key={item.key}
            type='button'
            aria-pressed={isVisible}
            onClick={() => onToggle(item.key)}
            className={cn(
              'hover:bg-muted focus-visible:ring-ring flex items-center gap-1.5 rounded-md px-2 py-1 text-xs outline-none focus-visible:ring-2',
              !isVisible && 'text-muted-foreground line-through opacity-60'
            )}
            title={isVisible ? `Ocultar ${item.label}` : `Mostrar ${item.label}`}
          >
            <span
              className={cn(
                'h-2.5 w-2.5 shrink-0 rounded-[2px] bg-(--legend-color)',
                item.dashed && 'h-0.5 w-3 rounded-none'
              )}
              style={{ ['--legend-color' as string]: item.color }}
            />
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
