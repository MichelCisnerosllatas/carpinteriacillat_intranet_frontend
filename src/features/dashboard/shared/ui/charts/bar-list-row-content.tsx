import { cn } from '@/shared/lib/utils'

export type BarListItem = {
  id: string
  label: string
  /** Texto secundario bajo el nombre (ej. "Producto · 35.5 m2"). */
  sublabel?: string
  /** Valor principal ya formateado (ej. "S/ 15,000.00"). */
  valueLabel: string
  /** Texto a la derecha del valor (ej. "30 % del total"). */
  shareLabel?: string
  /** Largo visual de la barra 0–100 (relativo al mayor de la lista; no es un dato de negocio). */
  barPct: number
}

type Props = {
  item: BarListItem
  /** true = otra fila está elegida: esta barra se atenúa. */
  dimmed?: boolean
}

// Contenido visual de UNA fila de una lista de barras horizontales: nombre, valor y barra.
// Lo usan RankingBarList (filas que navegan) y SelectableBarList (filas que filtran).
export function BarListRowContent({ item, dimmed = false }: Props) {
  return (
    <>
      <span className='flex items-baseline justify-between gap-3 text-sm'>
        <span className='min-w-0'>
          <span className='block truncate font-medium'>{item.label}</span>
          {item.sublabel && <span className='text-muted-foreground block truncate text-xs'>{item.sublabel}</span>}
        </span>
        <span className='shrink-0 text-right'>
          <span className='block font-semibold tabular-nums'>{item.valueLabel}</span>
          {item.shareLabel && <span className='text-muted-foreground block text-xs'>{item.shareLabel}</span>}
        </span>
      </span>
      <span className='bg-muted block h-2 w-full overflow-hidden rounded-full'>
        <span
          className={cn(
            'block h-full w-(--bar) rounded-full bg-(--chart-1) transition-[width,opacity] duration-500',
            dimmed && 'opacity-40'
          )}
          style={{ ['--bar' as string]: `${Math.max(0, Math.min(100, item.barPct))}%` }}
        />
      </span>
    </>
  )
}
