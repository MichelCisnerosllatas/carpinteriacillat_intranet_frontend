'use client'

import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'

type IconLinkButtonProps = {
  /** Ruta a la que navega (ej. "/sales/15"). */
  href: string
  /** Texto del tooltip y del `aria-label` (el enlace no tiene texto visible). */
  label: string
  /** El ícono (ej. <Eye />, <ChevronRight />). */
  icon: ReactNode
  className?: string
  tooltipSide?: ComponentProps<typeof TooltipContent>['side']
}

/**
 * Enlace de SOLO ÍCONO (ej. › o 👁 en una fila de tabla). Es un <a> real: funciona el clic con la
 * rueda, "abrir en otra pestaña" y el lector de pantalla lo anuncia como enlace.
 * Se ve como ENLACE (color de marca, sin fondo ni borde de botón); la etiqueta sale en el tooltip
 * al pasar el mouse o al llegar con Tab. Para acciones que NO navegan usa <IconButton />.
 *
 * Uso:
 *   <IconLinkButton href='/sales/15' label='Ver venta' icon={<Eye />} />
 */
export function IconLinkButton({ href, label, icon, className, tooltipSide }: IconLinkButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          aria-label={label}
          className={cn(
            'text-accent-warm-foreground dark:text-primary inline-flex size-8 shrink-0 items-center justify-center rounded-sm',
            'hover:opacity-80 focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none [&_svg]:size-4',
            className
          )}
        >
          {icon}
        </Link>
      </TooltipTrigger>
      <TooltipContent side={tooltipSide}>{label}</TooltipContent>
    </Tooltip>
  )
}
