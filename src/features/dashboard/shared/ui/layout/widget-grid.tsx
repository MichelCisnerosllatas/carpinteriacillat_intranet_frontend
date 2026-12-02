import { Children, type ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

// Grilla de gráficos secundarios (spec V4 §4.1): 2 columnas en escritorio solo si hay 2 o más
// widgets; con uno solo ocupa el ancho completo. Los widgets no autorizados se pasan como `false`
// ({show && <Widget/>}) y no cuentan: así no quedan huecos.
export function WidgetGrid({ children }: { children: ReactNode }) {
  const count = Children.toArray(children).length
  if (count === 0) return null
  return <div className={cn('grid grid-cols-1 gap-4', count > 1 && 'lg:grid-cols-2')}>{children}</div>
}
