'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { BarListRowContent, type BarListItem } from './bar-list-row-content'

export type RankingBarItem = BarListItem & {
  /** Destino de la fila (ficha o reporte). undefined = sin destino: la fila NO es clickeable. */
  href?: string
  /** Texto accesible del enlace (ej. "Ver reporte de ACME SAC"). */
  linkLabel?: string
}

type Props = {
  items: RankingBarItem[]
  /** Descripción del grupo para lectores de pantalla (ej. "Top productos"). */
  ariaLabel: string
}

// Ranking en barras horizontales (orden que ya manda el backend). Regla de clic V6 §3:
//   - fila con destino → es un enlace real (<Link>) con › al final: navega a la ficha o al reporte;
//   - fila sin destino → texto normal, sin cursor de mano ni ›.
// Los valores ya están en la fila: no hay panel de detalle.
export function RankingBarList({ items, ariaLabel }: Props) {
  return (
    <ul className='flex flex-col gap-1.5' aria-label={ariaLabel}>
      {items.map((item) => (
        <li key={item.id}>
          {item.href ? (
            <Link
              href={item.href}
              aria-label={item.linkLabel}
              className='hover:bg-muted/60 focus-visible:ring-ring flex w-full items-center gap-2 rounded-md px-2 py-1.5 outline-none focus-visible:ring-2'
            >
              <span className='flex min-w-0 flex-1 flex-col gap-1'>
                <BarListRowContent item={item} />
              </span>
              <ChevronRight className='text-accent-warm-foreground dark:text-primary h-4 w-4 shrink-0' aria-hidden='true' />
            </Link>
          ) : (
            <div className='flex w-full flex-col gap-1 px-2 py-1.5'>
              <BarListRowContent item={item} />
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
