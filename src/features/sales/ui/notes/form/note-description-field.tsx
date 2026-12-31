import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import type { NoteReason } from '../../../data/note'

interface NoteDescriptionFieldProps {
  reason: NoteReason | null
  value: string
  onChange: (text: string) => void
}

/** Descripción del motivo. Se llena sola al elegirlo y se puede cambiar. */
export function NoteDescriptionField({ reason, value, onChange }: NoteDescriptionFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="note-description">
        Descripción
        <InfoTooltip text="Sale impresa en la nota. Puedes explicar mejor el motivo." />
      </Label>
      <Input
        id="note-description"
        maxLength={250}
        disabled={!reason}
        placeholder={reason?.label ?? 'Se llena al elegir el motivo'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
