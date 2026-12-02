import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import { Label } from '@/shared/ui/label'

type Props = {
  label: string
  /** Ancho en pantallas medianas o grandes (en el celular ocupa toda la fila). */
  className?: string
  children: ReactNode
}

// Etiqueta + control de un filtro, con el mismo tamaño que los filtros de periodo y moneda.
export function ReportFilterField({ label, className = 'sm:w-56', children }: Props) {
  return (
    <div className={cn('grid w-full gap-1.5', className)}>
      <Label className='text-muted-foreground text-xs'>{label}</Label>
      {children}
    </div>
  )
}
