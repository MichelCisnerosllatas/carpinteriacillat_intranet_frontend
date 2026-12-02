'use client'

import { cn } from '@/shared/lib/utils'
import { BarListRowContent, type BarListItem } from './bar-list-row-content'

type Props = {
  items: BarListItem[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  /** Descripción del grupo para lectores de pantalla (ej. "Ventas por categoría"). */
  ariaLabel: string
}

// Barras horizontales que FILTRAN (ej. categoría → filtra el ranking de productos). Cada fila es un
// botón (mouse, tap o Tab + Enter); volver a pulsar la fila elegida quita el filtro.
// Si la fila solo debe abrir un destino, usar RankingBarList.
export function SelectableBarList({ items, selectedId, onSelect, ariaLabel }: Props) {
  return (
    <ul className='flex flex-col gap-1.5' aria-label={ariaLabel}>
      {items.map((item) => {
        const isSelected = item.id === selectedId
        return (
          <li key={item.id}>
            <button
              type='button'
              aria-pressed={isSelected}
              onClick={() => onSelect(isSelected ? null : item.id)}
              className={cn(
                'hover:bg-muted/60 focus-visible:ring-ring flex w-full flex-col gap-1 rounded-md px-2 py-1.5 text-left outline-none focus-visible:ring-2',
                isSelected && 'bg-muted ring-primary/40 ring-1'
              )}
            >
              {/* Con una fila elegida, las demás se atenúan (además la elegida lleva fondo y aria-pressed). */}
              <BarListRowContent item={item} dimmed={selectedId !== null && !isSelected} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}
