'use client'

import { AlertCircle, CircleSlash, RefreshCw } from 'lucide-react'
import { Card } from '@/shared/ui/card'
import { IconButton } from '@/shared/ui/icon-button'
import { Skeleton } from '@/shared/ui/skeleton'
import type { BlockView } from '../../lib/use-block-view'

type Props<B> = {
  /** Estado del bloque de KPI que todavía NO está listo. */
  view: Exclude<BlockView<B>, { state: 'ready' }>
  /** Cuántas tarjetas ocupa el bloque cuando tiene datos (para no mover el layout). */
  count: number
  /** Nombre del grupo de indicadores (ej. "Indicadores de ventas"). */
  title: string
  onRetry: () => void
}

// Lo que ocupa el lugar de un grupo de KPI mientras carga, si falla o si el backend dijo que no
// está disponible. Mantiene la misma cantidad de celdas en la grilla (sin saltos de layout).
export function KpiBlockFallback<B>({ view, count, title, onRetry }: Props<B>) {
  if (view.state === 'loading') {
    return (
      <>
        {Array.from({ length: count }, (_, index) => (
          <Card key={index} className='gap-3 p-4'>
            <Skeleton className='h-4 w-28' />
            <Skeleton className='h-7 w-36' />
            <Skeleton className='h-3 w-24' />
          </Card>
        ))}
      </>
    )
  }

  const isError = view.state === 'error'
  return (
    <Card className='col-span-full flex-row items-center gap-3 p-4'>
      {isError ? (
        <AlertCircle className='text-destructive h-5 w-5 shrink-0' />
      ) : (
        <CircleSlash className='text-muted-foreground h-5 w-5 shrink-0' />
      )}
      <div className='min-w-0 flex-1'>
        <p className='text-sm font-medium'>
          {title}: {isError ? 'no se pudieron cargar' : view.status === 'not_applicable' ? 'no aplica' : 'no disponible'}
        </p>
        <p className='text-muted-foreground text-xs'>{isError ? view.message : view.reason}</p>
      </div>
      {isError && <IconButton label='Reintentar' icon={<RefreshCw />} onClick={onRetry} />}
    </Card>
  )
}
