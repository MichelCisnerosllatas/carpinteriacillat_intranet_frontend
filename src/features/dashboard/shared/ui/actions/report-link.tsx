'use client'

import { ArrowUpRight } from 'lucide-react'
import { TextLink } from '@/shared/ui/text-link'

type Props = {
  /** undefined = el usuario no puede abrir el reporte (o el reporte no admite el filtro): no se pinta. */
  href: string | undefined
  /** Texto explícito: "Ver reporte de ventas de noviembre". */
  label: string
}

// Enlace a un reporte (V5 §5: las acciones que NAVEGAN son links de texto, no botones).
// ↗ (arrow-up-right) = abrir un reporte o detalle dentro del sistema; NO implica otra pestaña.
// Sin permiso del reporte no aparece: la selección del gráfico sigue siendo solo local.
export function ReportLink({ href, label }: Props) {
  if (!href) return null
  return (
    <TextLink href={href} icon={<ArrowUpRight />}>
      {label}
    </TextLink>
  )
}
