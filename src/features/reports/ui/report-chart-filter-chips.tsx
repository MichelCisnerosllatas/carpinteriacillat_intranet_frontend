'use client'

import { Filter } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { ChartFilterTarget } from '../lib/chart-filter'
import { useReportStore } from '../stores/useReportStore'

type Props = {
  target: ChartFilterTarget
}

// Debajo de una dona por estado / método / tipo: cada segmento se puede usar como filtro del
// mismo reporte (con la `key` que manda el backend). Volver a pulsar el activo lo quita.
export function ReportChartFilterChips({ target }: Props) {
  const current = useReportStore((s) => s.filters[target.stateKey])
  const setFilter = useReportStore((s) => s.setFilter)

  return (
    <div className='flex flex-wrap items-center gap-1.5'>
      <Filter className='text-muted-foreground h-3.5 w-3.5' aria-hidden />
      <span className='text-muted-foreground text-xs'>Filtrar:</span>
      {target.items.map((item) => {
        const isActive = current === item.value
        return (
          <button
            key={item.value}
            type='button'
            aria-pressed={isActive}
            onClick={() => setFilter(target.stateKey, isActive ? null : item.value)}
            className={cn(
              'rounded-full border px-2.5 py-0.5 text-xs transition-colors',
              isActive ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted'
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
