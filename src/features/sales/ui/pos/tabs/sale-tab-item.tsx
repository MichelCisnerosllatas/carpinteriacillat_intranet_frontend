// src/features/sales/ui/pos/tabs/sale-tab-item.tsx
'use client'

import { ShoppingCart, User, Users, X } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface SaleTabItemProps {
  /** Para que la barra encuentre esta pestaña y la desplace a la vista. */
  tabId: string
  title: string
  /** Qué ícono va a la izquierda: sin cliente 🛒, cliente 👤, "Cliente varios" 👥. */
  kind: 'empty' | 'client' | 'generic'
  /** Cantidad de productos en el carrito de esa venta (no se muestra si es 0). */
  itemsCount: number
  /** Número del atajo Alt+N (1..8), o null si no tiene. */
  shortcutNumber: number | null
  /** true si el mismo cliente está en otra pestaña: se marca con un punto ámbar. */
  duplicated: boolean
  active: boolean
  onSelect: () => void
  onClose: () => void
}

const ICONS = { empty: ShoppingCart, client: User, generic: Users }

/**
 * Una pestaña estilo navegador:
 *   ╭──────────────────────╮
 *   │ 👤 Juan Pérez   3  ✕ │
 *  ─╯                      ╰─
 * - Activa: fondo de la página y bordes arriba/costados (se "une" con la línea de abajo).
 * - Inactiva: transparente; la ✕ aparece al pasar el mouse (como en Chrome).
 */
export function SaleTabItem({
  tabId,
  title,
  kind,
  itemsCount,
  shortcutNumber,
  duplicated,
  active,
  onSelect,
  onClose,
}: SaleTabItemProps) {
  const Icon = ICONS[kind]
  const hint = [
    title,
    duplicated ? 'Este cliente está en otra pestaña' : null,
    shortcutNumber ? `Alt+${shortcutNumber}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div
      data-tab-id={tabId}
      className={cn(
        // Animación suave al aparecer (tw-animate-css).
        'group animate-in fade-in-0 slide-in-from-bottom-1 relative flex h-9 w-44 shrink-0 items-center rounded-t-lg border border-b-0 text-sm duration-200 md:w-52',
        active
          ? 'bg-background text-foreground border-border'
          : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground border-transparent'
      )}
    >
      <button
        type="button"
        role="tab"
        aria-selected={active}
        title={hint}
        onClick={onSelect}
        className="focus-visible:ring-ring flex h-full min-w-0 flex-1 items-center gap-2 rounded-tl-lg pl-3 outline-none focus-visible:ring-2 focus-visible:ring-inset"
      >
        <Icon className={cn('size-3.5 shrink-0', active && 'text-primary')} />
        <span className={cn('truncate', active && 'font-medium')}>{title}</span>
        {duplicated && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-amber-500" />}
        {itemsCount > 0 && (
          <span
            className={cn(
              'ms-auto shrink-0 rounded-full px-1.5 text-[11px] leading-4 font-medium tabular-nums',
              active ? 'bg-primary text-primary-foreground' : 'bg-muted-foreground/15'
            )}
          >
            {itemsCount}
          </span>
        )}
      </button>

      <button
        type="button"
        aria-label={`Cerrar ${title}`}
        title="Cerrar"
        onClick={onClose}
        className={cn(
          'hover:bg-muted-foreground/15 focus-visible:ring-ring mx-1 shrink-0 rounded-full p-1 outline-none focus-visible:opacity-100 focus-visible:ring-2',
          // Activa: ✕ siempre visible. Inactiva: solo al pasar el mouse.
          active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        )}
      >
        <X className="size-3.5" />
      </button>
    </div>
  )
}
