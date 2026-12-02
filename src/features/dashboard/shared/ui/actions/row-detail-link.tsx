'use client'

import { ChevronRight } from 'lucide-react'
import { IconLinkButton } from '@/shared/ui/icon-link-button'

type Props = {
  /** undefined = sin permiso del módulo destino: no se pinta. */
  href: string | undefined
  /** Ej. "Abrir venta F001-120" (sale en el tooltip y en el aria-label). */
  label: string
}

// Abrir el detalle de una FILA en su módulo de gestión (› = chevron-right). Es un enlace de ícono
// con estilo de enlace (no de botón). Quien llama decide el permiso operativo (sales.view...).
export function RowDetailLink({ href, label }: Props) {
  if (!href) return null
  return <IconLinkButton href={href} label={label} icon={<ChevronRight />} />
}
