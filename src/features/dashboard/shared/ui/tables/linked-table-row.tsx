'use client'

import type { MouseEvent, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/shared/lib/utils'
import { TableCell, TableRow } from '@/shared/ui/table'
import { RowDetailLink } from '../actions/row-detail-link'

type Props = {
  /** Destino de la fila (ficha o reporte). undefined = sin destino: la fila NO es clickeable. */
  href?: string
  /** Texto accesible del › (ej. "Abrir venta F001-120"). */
  label: string
  /** true si la tabla tiene la columna del ›: una fila sin destino deja esa celda vacía. */
  hasLinkColumn: boolean
  /** Fila resaltada (ej. el mes elegido en la barra global). */
  selected?: boolean
  className?: string
  children: ReactNode
}

// Fila de tabla del dashboard con la regla de clic V6 §3:
//   - con destino → toda la fila navega (cursor de mano) y al final va el › (enlace real, para teclado);
//   - sin destino → fila normal: sin cursor de mano ni ›.
export function LinkedTableRow({ href, label, hasLinkColumn, selected = false, className, children }: Props) {
  const router = useRouter()

  const handleClick = (event: MouseEvent<HTMLTableRowElement>) => {
    if (!href) return
    // Si el clic fue sobre un enlace de la fila (el ›), ese enlace ya navega solo.
    if ((event.target as HTMLElement).closest('a')) return
    router.push(href)
  }

  return (
    <TableRow
      onClick={href ? handleClick : undefined}
      data-state={selected ? 'selected' : undefined}
      className={cn(href && 'cursor-pointer', className)}
    >
      {children}
      {hasLinkColumn && <TableCell className='w-10'>{href && <RowDetailLink href={href} label={label} />}</TableCell>}
    </TableRow>
  )
}
