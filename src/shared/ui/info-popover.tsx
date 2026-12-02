'use client'

import type { ReactNode } from 'react'
import { AlertTriangle, Info } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'

type InfoPopoverProps = {
  /** Explicación que se muestra al abrir (fórmula, periodo, alcance, aviso...). */
  children: ReactNode
  /** Nombre accesible del ícono (lo lee el lector de pantalla). */
  label?: string
  /** 'info' = ⓘ gris (explicación); 'warning' = ⚠ ámbar (dato con limitación). */
  tone?: 'info' | 'warning'
  className?: string
}

/**
 * Ícono pequeño (ⓘ) que abre una explicación al hacer CLIC (no al pasar el mouse).
 * Es un <button> sin borde ni fondo: se abre con Enter/Espacio y se cierra con Esc o
 * haciendo clic fuera (Popover de Radix). Sirve en celular porque no depende del hover.
 *
 * Uso:
 *   <InfoPopover label='Cómo se calcula'>Vendido / meta × 100</InfoPopover>
 */
export function InfoPopover({ children, label = 'Más información', tone = 'info', className }: InfoPopoverProps) {
  const Icon = tone === 'warning' ? AlertTriangle : Info

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type='button'
          aria-label={label}
          className={cn(
            'focus-visible:ring-ring inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2',
            tone === 'warning'
              ? 'text-amber-700 hover:text-amber-800 dark:text-amber-300'
              : 'text-muted-foreground hover:text-foreground',
            className
          )}
        >
          <Icon className='size-3.5' aria-hidden='true' />
        </button>
      </PopoverTrigger>
      <PopoverContent side='top' className='w-72 max-w-[calc(100vw-2rem)] p-3 text-xs leading-relaxed'>
        {children}
      </PopoverContent>
    </Popover>
  )
}
