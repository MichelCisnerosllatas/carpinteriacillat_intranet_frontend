import { Children, type ReactNode } from 'react'

// Fila de KPI (spec V4 §4.1): 4 por fila en escritorio, 2 en tablet y 1 en móvil. Las tarjetas de
// una misma fila se estiran a la misma altura (grid + align stretch). Si un grupo de KPI no está
// autorizado no se monta ({show && <Kpis/>}) y los demás se reacomodan sin huecos.
export function KpiGrid({ children }: { children: ReactNode }) {
  if (Children.toArray(children).length === 0) return null
  return <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>{children}</div>
}
