import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { SALE_PAYMENT_STATUS_OPTIONS } from '../../data/data'
import type { SalePaymentStatus } from '../../data/schema'
import type { PagedFilters } from '../../stores/createPagedListStore'

interface PaymentStatusFilterProps {
  filters: PagedFilters
  onChange: (changes: PagedFilters) => void
}

/** Filtro "Cobro" de "Ventas facturadas": para ver cuáles deben todavía. */
export function PaymentStatusFilter({ filters, onChange }: PaymentStatusFilterProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-muted-foreground text-xs">Cobro</span>
      <Select
        value={filters.payment_status ?? 'all'}
        onValueChange={(value) =>
          onChange({ payment_status: value === 'all' ? undefined : (value as SalePaymentStatus) })
        }
      >
        <SelectTrigger size="sm" className="w-full sm:w-[150px]" aria-label="Cobro">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los cobros</SelectItem>
          {SALE_PAYMENT_STATUS_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
