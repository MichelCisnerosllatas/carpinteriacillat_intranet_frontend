import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { NOTE_KINDS, type NoteCode } from '../../data/note'

/** Etiqueta "Crédito" o "Débito". */
export function NoteTypeBadge({ code }: { code: NoteCode }) {
  const { shortLabel, badge } = NOTE_KINDS[code]
  return (
    <Badge variant="outline" className={cn('text-xs', badge)}>
      {shortLabel}
    </Badge>
  )
}
