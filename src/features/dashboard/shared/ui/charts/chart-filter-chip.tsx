'use client'

import { X } from 'lucide-react'
import { ReportLink } from '../actions/report-link'

type Props = {
  /** Lo que está filtrado (ej. "Nov 2026", "Atendido"). */
  label: string
  /** Quita el filtro (el ✕ del chip). */
  onClear: () => void
  /** Reporte con el mismo filtro. undefined = no hay reporte o no hay permiso: no se pinta. */
  reportHref?: string
}

// Regla de clic V6 §3: al tocar una barra o un punto SOLO aparece el chip "<Mes> ✕" y el enlace
// "Ver reporte ↗". Los valores NO se repiten aquí: el único lugar con valores es el tooltip.
// aria-live anuncia el filtro a los lectores de pantalla.
export function ChartFilterChip({ label, onClear, reportHref }: Props) {
  return (
    <div aria-live='polite' className='mt-3 flex flex-wrap items-center gap-3'>
      <button
        type='button'
        onClick={onClear}
        aria-label={`Quitar filtro: ${label}`}
        title='Quitar filtro'
        className='bg-muted hover:bg-muted/70 focus-visible:ring-ring inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium outline-none focus-visible:ring-2'
      >
        {label}
        <X className='h-3 w-3' aria-hidden='true' />
      </button>
      <ReportLink href={reportHref} label='Ver reporte' />
    </div>
  )
}
