// src/features/sales/ui/pos/tabs/pending-sales-notice.tsx
'use client'

import { Info } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

interface PendingSalesNoticeProps {
  /** Nombres de las pestañas con datos ("Juan Pérez", "Cliente 2"...). */
  names: string[]
  onContinue: () => void
  onDiscardAll: () => void
}

/** Máximo de nombres que se listan; el resto se resume como "y N más". */
const MAX_NAMES = 3

/**
 * Aviso al entrar a "Realizar venta" si quedaron ventas sin terminar (de una visita anterior):
 *
 *   ⓘ Tienes 3 ventas sin terminar: Juan Pérez, Cliente 2, María R.
 *                                           [Continuar] [Descartar todas]
 *
 * No bloquea la pantalla: se puede seguir trabajando con el aviso abierto.
 */
export function PendingSalesNotice({ names, onContinue, onDiscardAll }: PendingSalesNoticeProps) {
  const count = names.length
  const shown = names.slice(0, MAX_NAMES).join(', ')
  const rest = count > MAX_NAMES ? ` y ${count - MAX_NAMES} más` : ''

  return (
    <Alert className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-3">
        <Info className="text-primary mt-0.5 size-4 shrink-0" />
        <div className="flex flex-col gap-0.5">
          <AlertTitle>
            {count === 1 ? 'Tienes 1 venta sin terminar' : `Tienes ${count} ventas sin terminar`}
          </AlertTitle>
          <AlertDescription className="text-xs">
            {shown}
            {rest}. Se guardaron automáticamente.
          </AlertDescription>
        </div>
      </div>

      <div className="flex shrink-0 gap-2 sm:ms-4">
        <Button type="button" size="sm" variant="outline" onClick={onDiscardAll}>
          Descartar todas
        </Button>
        <Button type="button" size="sm" onClick={onContinue}>
          Continuar
        </Button>
      </div>
    </Alert>
  )
}
