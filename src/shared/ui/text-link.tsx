import Link from 'next/link'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

type TextLinkProps = {
  /** Ruta a la que navega (ej. "/reports/ventas?..."). */
  href: string
  children: ReactNode
  /** Ícono al final del texto (ej. <ArrowUpRight /> = abrir reporte, <ArrowRight /> = otra página). */
  icon?: ReactNode
  className?: string
}

/**
 * Enlace de TEXTO para las acciones que NAVEGAN ("Ver reporte ↗", "Ir a Metas →").
 * Se ve como un enlace (color de marca, subrayado al pasar el mouse o con foco), sin fondo ni
 * borde de botón: así no se confunde con los botones que ejecutan acciones (Actualizar, Exportar).
 * Es un <Link> real: funciona el clic con la rueda y "abrir en otra pestaña".
 *
 * Color: en modo claro se usa el tono oscuro del amarillo institucional (el amarillo puro no se
 * lee sobre blanco); en modo oscuro, el amarillo primario.
 *
 * Uso:
 *   <TextLink href='/reports/ventas' icon={<ArrowUpRight />}>Ver reporte</TextLink>
 */
export function TextLink({ href, children, icon, className }: TextLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        'text-accent-warm-foreground dark:text-primary inline-flex items-center gap-1 rounded-sm text-sm font-medium underline-offset-4',
        'hover:underline focus-visible:underline focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
        '[&_svg]:size-4 [&_svg]:shrink-0',
        className
      )}
    >
      {children}
      {icon && <span aria-hidden='true' className='inline-flex'>{icon}</span>}
    </Link>
  )
}
