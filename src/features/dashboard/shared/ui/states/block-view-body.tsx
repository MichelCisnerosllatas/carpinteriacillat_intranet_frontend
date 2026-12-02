'use client'

import type { ReactNode } from 'react'
import { AlertCircle, ChartColumn, Info, RefreshCw } from 'lucide-react'
import { IconButton } from '@/shared/ui/icon-button'
import { Skeleton } from '@/shared/ui/skeleton'
import type { BlockView } from '../../lib/use-block-view'
import { BlockUnavailableMessage } from './block-unavailable-message'

type Props<B> = {
  view: BlockView<B>
  onRetry: () => void
  /** ¿El bloque cargó pero no tiene registros? */
  isEmpty?: (block: B) => boolean
  emptyMessage?: string
  children: (block: B) => ReactNode
}

// Los mismos 5 estados de DashboardWidgetCard (cargando, error, no disponible, vacío, con datos)
// pero SIN tarjeta: sirve para el contenido de una pestaña dentro de una tarjeta (ej. "Flujo de ventas").
export function BlockViewBody<B>({ view, onRetry, isEmpty, emptyMessage = 'Sin datos.', children }: Props<B>) {
  if (view.state === 'loading') return <Skeleton className='h-[300px] w-full' />

  if (view.state === 'error') {
    return (
      <div className='flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-6 text-center'>
        <AlertCircle className='text-destructive h-8 w-8' />
        <p className='text-muted-foreground max-w-xs text-sm'>{view.message}</p>
        <IconButton label='Reintentar' icon={<RefreshCw />} onClick={onRetry} />
      </div>
    )
  }

  if (view.state === 'unavailable') return <BlockUnavailableMessage reason={view.reason} status={view.status} />

  if (isEmpty?.(view.block)) {
    return (
      <div className='flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-6 text-center'>
        <ChartColumn className='text-muted-foreground/60 h-8 w-8' />
        <p className='text-muted-foreground max-w-xs text-sm'>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <>
      {view.notice && (
        <p role='note' className='text-muted-foreground mb-3 flex items-start gap-1.5 text-xs'>
          <Info className='mt-0.5 h-3.5 w-3.5 shrink-0' /> {view.notice}
        </p>
      )}
      {children(view.block)}
    </>
  )
}
