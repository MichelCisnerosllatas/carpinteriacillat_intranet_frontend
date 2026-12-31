// src/features/sales/ui/pos/sale-observation-field.tsx
'use client'

import { useState } from 'react'
import { MessageSquareText } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { Label } from '@/shared/ui/label'
import { Switch } from '@/shared/ui/switch'
import { Textarea } from '@/shared/ui/textarea'
import { MAX_SHOWN_OBSERVATION } from '../../lib/sale-pos'
import { useSalePosStore } from '../../stores/useSalePosStore'
import { FieldError } from './field-error'

/**
 * Observaciones de la venta (opcional). El interruptor decide si el cliente las lee en su
 * comprobante o si son solo internas. Queda plegado mientras no tenga texto.
 */
export function SaleObservationField({ error }: { error?: string }) {
  const { observation, setObservation, showObservation, setShowObservation } = useSalePosStore()
  const [open, setOpen] = useState(false)

  if (!open && observation.trim() === '') {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-muted-foreground w-fit"
        onClick={() => setOpen(true)}
      >
        <MessageSquareText className="size-4" />
        Agregar observaciones
      </Button>
    )
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="pos-observation">Observaciones</Label>
      <Textarea
        id="pos-observation"
        rows={2}
        className="resize-none"
        placeholder="Ej: Garantía de 12 meses. Entregar por la tarde."
        value={observation}
        autoFocus={open}
        onChange={(e) => setObservation(e.target.value)}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Switch
            id="pos-show-observation"
            checked={showObservation}
            onCheckedChange={setShowObservation}
          />
          <Label htmlFor="pos-show-observation" className="font-normal">
            Mostrar en el comprobante
          </Label>
          <InfoTooltip text="Activado: el cliente la lee en el PDF A4 (no sale en el ticket). Desactivado: solo se ve en este sistema." />
        </div>
        {showObservation && (
          <span className="text-muted-foreground text-xs tabular-nums">
            {observation.trim().length}/{MAX_SHOWN_OBSERVATION}
          </span>
        )}
      </div>
      <FieldError message={error} />
    </div>
  )
}
