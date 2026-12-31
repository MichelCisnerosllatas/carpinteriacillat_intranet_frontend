import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { NOTE_BILLING_FILTERS } from '../../../data/billing'
import type { PagedFilters } from '../../../stores/createPagedListStore'

interface NotesBillingFilterProps {
  filters: PagedFilters
  onChange: (changes: PagedFilters) => void
}

/** Estado en SUNAT de las notas. Va dentro del panel "Filtros". */
export function NotesBillingFilter({ filters, onChange }: NotesBillingFilterProps) {
  const billing = NOTE_BILLING_FILTERS.find((f) => f.statuses === filters.billing_status)

  return (
    <div className="flex flex-col gap-1">
      <span className="text-muted-foreground text-xs">SUNAT</span>
      <Select
        value={billing?.value ?? 'all'}
        onValueChange={(value) =>
          onChange({
            billing_status: NOTE_BILLING_FILTERS.find((f) => f.value === value)?.statuses,
          })
        }
      >
        <SelectTrigger size="sm" className="w-full" aria-label="Estado en SUNAT">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          {NOTE_BILLING_FILTERS.map((f) => (
            <SelectItem key={f.value} value={f.value}>
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
