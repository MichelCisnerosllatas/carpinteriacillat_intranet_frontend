// src/features/sales/ui/pos/tabs/sale-pos-title-bar.tsx
'use client'

import { BackButton } from '@/shared/ui/back-button'
import { SaleTabsBar } from './sale-tabs-bar'

interface SalePosTitleBarProps {
  onNewTab: () => void
  onCloseTab: (tabId: string) => void
}

/**
 * Fila superior de "Realizar venta" (solo al crear), estilo navegador:
 *
 *   ←  ╭─────────────────╮╭──────────────╮
 *      │ 👤 Juan Pérez 3 ✕││ 🛒 Nueva venta ✕│ (+)
 *   ───╯                 ╰┴──────────────┴──────────
 *
 * Ocupa el lugar del antiguo título "← Realizar Venta" (el título ya está en el header y en el
 * breadcrumb), así el formulario no baja. Queda fija debajo del header al bajar (sticky).
 *
 * La línea de abajo es un `box-shadow` interno: la pestaña activa (con fondo) la tapa y así
 * parece "unida" al contenido, como en el navegador.
 */
export function SalePosTitleBar({ onNewTab, onCloseTab }: SalePosTitleBarProps) {
  return (
    <div className="bg-background/95 supports-[backdrop-filter]:bg-background/85 sticky top-16 z-20 -mx-4 px-4 pt-1.5 backdrop-blur">
      <div className="flex items-end gap-2 shadow-[inset_0_-1px_0_var(--border)]">
        <BackButton fallbackHref="/sales" label="Volver a ventas" className="mb-1 shrink-0" />
        <SaleTabsBar onNewTab={onNewTab} onCloseTab={onCloseTab} />
      </div>
    </div>
  )
}
