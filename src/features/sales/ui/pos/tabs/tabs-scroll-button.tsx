// src/features/sales/ui/pos/tabs/tabs-scroll-button.tsx
'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface TabsScrollButtonProps {
  direction: 'left' | 'right'
  /** Solo se ve si hay pestañas escondidas hacia ese lado. */
  visible: boolean
  onClick: () => void
}

/**
 * Flecha ‹ o › en una esquina de las pestañas. Va encima de las pestañas con un degradado,
 * para que se note que hay más hacia ese lado (en vez de mostrar la barra de scroll).
 */
export function TabsScrollButton({ direction, visible, onClick }: TabsScrollButtonProps) {
  const Icon = direction === 'left' ? ChevronLeft : ChevronRight

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-y-0 z-10 flex items-center transition-opacity',
        direction === 'left'
          ? 'from-background left-0 bg-gradient-to-r pr-6'
          : 'from-background right-0 bg-gradient-to-l pl-6',
        visible ? 'opacity-100' : 'opacity-0'
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={direction === 'left' ? 'Ver pestañas anteriores' : 'Ver más pestañas'}
        disabled={!visible}
        onClick={onClick}
        className="bg-background hover:bg-muted pointer-events-auto flex size-7 items-center justify-center rounded-full border shadow-sm disabled:pointer-events-none"
      >
        <Icon className="size-4" />
      </button>
    </div>
  )
}
