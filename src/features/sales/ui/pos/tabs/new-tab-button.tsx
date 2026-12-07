// src/features/sales/ui/pos/tabs/new-tab-button.tsx
'use client'

import { Plus } from 'lucide-react'
import { IconButton } from '@/shared/ui/icon-button'
import { MAX_SALE_TABS } from '../../../lib/sale-tabs'

interface NewTabButtonProps {
  /** true cuando ya hay el máximo de pestañas. */
  disabled: boolean
  onClick: () => void
}

/** Botón "+" redondo pegado a la última pestaña (como en el navegador). */
export function NewTabButton({ disabled, onClick }: NewTabButtonProps) {
  return (
    <IconButton
      label={disabled ? `Máximo ${MAX_SALE_TABS} ventas a la vez` : 'Nueva venta (Alt+N)'}
      variant="ghost"
      className="mb-0.5 size-8 shrink-0 rounded-full"
      disabled={disabled}
      onClick={onClick}
      icon={<Plus className="size-4" />}
    />
  )
}
