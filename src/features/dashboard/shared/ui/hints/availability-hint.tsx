'use client'

import { InfoPopover } from '@/shared/ui/info-popover'

type Props = {
  /** `availability.reason` de un bloque `partial` (ej. "Saldo ACTUAL a hoy..."). null = no se pinta. */
  reason: string | null
}

// Aviso de dato con limitación (availability = partial, contrato V4 §6): ⚠ ámbar que se abre al
// hacer clic. Se usa en los KPI, donde no hay espacio para el texto completo.
export function AvailabilityHint({ reason }: Props) {
  if (!reason) return null
  return (
    <InfoPopover tone='warning' label='Aviso sobre este dato'>
      {reason}
    </InfoPopover>
  )
}
