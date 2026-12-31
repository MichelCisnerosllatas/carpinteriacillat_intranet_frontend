import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { NOTE_CODES, NOTE_KINDS, type NoteCode } from '../../../data/note'
import type { PagedFilters } from '../../../stores/createPagedListStore'

interface NotesFiltersProps {
  filters: PagedFilters
  onChange: (changes: PagedFilters) => void
}

/** Filtro propio del listado de notas que está siempre a la vista: tipo (crédito o débito). */
export function NotesFilters({ filters, onChange }: NotesFiltersProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-muted-foreground text-xs">Tipo de nota</span>
      <Select
        value={filters.document_code ?? 'all'}
        onValueChange={(value) =>
          onChange({ document_code: value === 'all' ? undefined : (value as NoteCode) })
        }
      >
        <SelectTrigger size="sm" className="w-full sm:w-[150px]" aria-label="Tipo de nota">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas</SelectItem>
          {NOTE_CODES.map((code) => (
            <SelectItem key={code} value={code}>
              {NOTE_KINDS[code].shortLabel}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
