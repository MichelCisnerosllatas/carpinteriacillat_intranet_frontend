'use client'

import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { ChartCard } from '@/shared/ui/dashboard'
import type { BlockView } from '../../lib/use-block-view'
import { BlockUnavailableMessage } from './block-unavailable-message'

/** Contenido que puede depender del bloque ya cargado. */
type Slot<B> = ReactNode | ((block: B) => ReactNode)

type Props<B> = {
  title: string
  description?: Slot<B>
  /** Header: selector de métrica, ⓘ fórmula, ⚙ configurar, ↗ reporte... */
  action?: Slot<B>
  /** Footer: enlace explícito "Ver reporte … ↗". */
  footer?: Slot<B>
  view: BlockView<B>
  onRetry: () => void
  /** ¿El bloque cargó pero no tiene registros? (estado vacío ≠ no disponible). */
  isEmpty?: (block: B) => boolean
  emptyMessage?: string
  className?: string
  children: (block: B) => ReactNode
}

function renderSlot<B>(slot: Slot<B> | undefined, block: B | null): ReactNode {
  if (typeof slot === 'function') return block === null ? null : slot(block)
  return slot
}

// Tarjeta de un widget del dashboard V4 con los 5 estados diferenciados (spec §8):
// cargando (esqueleto) · error (+ reintentar) · no disponible (motivo) · vacío · con datos.
// Con availability "partial" se muestra el aviso arriba del contenido.
export function DashboardWidgetCard<B>({
  title,
  description,
  action,
  footer,
  view,
  onRetry,
  isEmpty,
  emptyMessage,
  className,
  children,
}: Props<B>) {
  const block = view.state === 'ready' ? view.block : null
  const empty = block !== null && isEmpty ? isEmpty(block) : false

  return (
    <ChartCard
      title={title}
      description={renderSlot(description, block)}
      action={renderSlot(action, block)}
      footer={block !== null ? renderSlot(footer, block) : undefined}
      isLoading={view.state === 'loading'}
      isError={view.state === 'error'}
      errorMessage={view.state === 'error' ? view.message : null}
      onRetry={onRetry}
      isEmpty={empty}
      emptyMessage={emptyMessage}
      hideWhenEmpty={false}
      className={className}
    >
      {view.state === 'unavailable' && <BlockUnavailableMessage reason={view.reason} status={view.status} />}
      {view.state === 'ready' && (
        <>
          {view.notice && (
            <p role='note' className='text-muted-foreground mb-3 flex items-start gap-1.5 text-xs'>
              <Info className='mt-0.5 h-3.5 w-3.5 shrink-0' /> {view.notice}
            </p>
          )}
          {children(view.block)}
        </>
      )}
    </ChartCard>
  )
}
