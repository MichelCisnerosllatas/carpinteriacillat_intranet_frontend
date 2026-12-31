import type { ReactNode } from 'react'
import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import {
  CREDIT_NOTE,
  NOTE_CODES,
  NOTE_KINDS,
  type NoteCode,
  type NoteReason,
} from '../../../data/note'
import { FieldError } from '../../pos/field-error'
import { NoteReasonAlert } from './note-reason-alert'

/** El nombre oficial de algunos motivos es muy largo para la lista: ahí se usa uno corto. */
const SHORT_LABELS: Record<string, string> = {
  '03': 'Corrección en la descripción',
  '11': 'Ajustes de exportación (no disponible)',
  '12': 'Ajustes de arroz pilado, IVAP (no disponible)',
  '13': 'Cambio de cuotas o fechas de pago',
}

const getShortLabel = (code: NoteCode, reason: NoteReason): string =>
  (code === CREDIT_NOTE && SHORT_LABELS[reason.code]) || reason.label

interface NoteReasonFieldsProps {
  code: NoteCode
  /** Motivos del tipo elegido. */
  reasons: NoteReason[]
  reason: NoteReason | null
  error: string | null
  typeLocked: boolean
  disabled: boolean
  onTypeChange: (code: NoteCode) => void
  onReasonChange: (code: string) => void
  /** Campo "Factura o boleta", al lado del motivo. */
  saleField: ReactNode
}

/** Fila de arriba: tipo de nota, motivo (cambia según el tipo) y factura o boleta. Debajo, el aviso. */
export function NoteReasonFields({
  code,
  reasons,
  reason,
  error,
  typeLocked,
  disabled,
  onTypeChange,
  onReasonChange,
  saleField,
}: NoteReasonFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1.5fr)]">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="note-type">Tipo de nota</Label>
          <Select
            value={code}
            disabled={typeLocked || disabled}
            onValueChange={(value) => onTypeChange(value as NoteCode)}
          >
            <SelectTrigger id="note-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {NOTE_CODES.map((option) => (
                <SelectItem key={option} value={option}>
                  {NOTE_KINDS[option].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="note-reason">
            Motivo
            {reasons.some((option) => option.kind === 'unavailable') && (
              <InfoTooltip text="Los motivos en gris corrigen facturas de exportación o de arroz pilado, que este sistema no emite." />
            )}
          </Label>
          <Select value={reason?.code ?? ''} disabled={disabled} onValueChange={onReasonChange}>
            <SelectTrigger
              id="note-reason"
              className="w-full"
              aria-invalid={Boolean(error) || undefined}
            >
              <SelectValue placeholder="Elige el motivo" />
            </SelectTrigger>
            <SelectContent>
              {reasons.map((option) => (
                <SelectItem
                  key={option.code}
                  value={option.code}
                  disabled={option.kind === 'unavailable'}
                >
                  {option.code} · {getShortLabel(code, option)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError message={error ?? undefined} />
        </div>

        <div className="min-w-0 sm:col-span-2 xl:col-span-1">{saleField}</div>
      </div>
      {reason ? (
        <NoteReasonAlert code={code} reason={reason} />
      ) : (
        <p className="text-muted-foreground text-xs">{NOTE_KINDS[code].description}</p>
      )}
    </div>
  )
}
