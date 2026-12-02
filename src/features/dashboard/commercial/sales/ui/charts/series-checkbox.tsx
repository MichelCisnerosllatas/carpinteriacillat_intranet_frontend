'use client'

import { cn } from '@/shared/lib/utils'
import { Checkbox } from '@/shared/ui/checkbox'
import { Label } from '@/shared/ui/label'

type Props = {
  id: string
  label: string
  /** Color CSS de la serie (el cuadrito hace de leyenda). */
  color: string
  /** Línea punteada (la meta). */
  dashed?: boolean
  checked: boolean
  onChange: (checked: boolean) => void
}

// Casilla para mostrar u ocultar una serie del gráfico "Por mes" (Meta, Cobros, año anterior).
// Reemplaza a los botones "Sin comparación / Año anterior / Cobros": cada casilla dice qué agrega.
export function SeriesCheckbox({ id, label, color, dashed = false, checked, onChange }: Props) {
  return (
    <div className='flex items-center gap-2'>
      <Checkbox id={id} checked={checked} onCheckedChange={(value) => onChange(value === true)} />
      <Label htmlFor={id} className='flex cursor-pointer items-center gap-1.5 text-sm font-normal'>
        <span
          className={cn('h-2.5 w-2.5 shrink-0 rounded-[2px] bg-(--series-color)', dashed && 'h-0.5 w-3 rounded-none')}
          style={{ ['--series-color' as string]: color }}
          aria-hidden='true'
        />
        {label}
      </Label>
    </div>
  )
}
