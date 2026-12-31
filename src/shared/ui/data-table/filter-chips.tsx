'use client'

import { X } from 'lucide-react'
import { formatDate } from '@/shared/lib/date'

export type FilterChip = {
  /** Nombre del filtro (ej. "Cliente"). Debe ser único en la lista: también es la `key`. */
  label: string
  /** Lo elegido, tal como lo lee el usuario (ej. "Juan Pérez"). */
  value: string
  /** Quita solo este filtro. */
  onRemove: () => void
}

/** Etiqueta del rango de fechas: `[]` si no hay ninguna. La ✕ quita las dos fechas a la vez. */
export function getDateChips(from: string, to: string, onRemove: () => void): FilterChip[] {
  if (!from && !to) return []
  const value =
    from && to
      ? `${formatDate(from)} – ${formatDate(to)}`
      : from
        ? `Desde ${formatDate(from)}`
        : `Hasta ${formatDate(to)}`
  return [{ label: 'Fecha', value, onRemove }]
}

interface DataTableFilterChipsProps {
  chips: FilterChip[]
  /** true mientras se pide la lista. */
  disabled?: boolean
}

/**
 * Etiquetas con los filtros del panel "Filtros" que están puestos: como el panel suele estar
 * cerrado, avisan que la lista está filtrada. Sin filtros no ocupa espacio.
 */
export function DataTableFilterChips({ chips, disabled }: DataTableFilterChipsProps) {
  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {chips.map((chip) => (
        <span
          key={chip.label}
          className="inline-flex h-6 max-w-full items-center gap-1 rounded-md border bg-muted/50 ps-2 pe-0.5 text-xs"
        >
          <span className="text-muted-foreground">{chip.label}:</span>
          <span className="max-w-52 truncate font-medium">{chip.value}</span>
          <button
            type="button"
            disabled={disabled}
            onClick={chip.onRemove}
            aria-label={`Quitar filtro ${chip.label}`}
            className="flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
    </div>
  )
}
