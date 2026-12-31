import type { ColumnDef } from '@tanstack/react-table'
import { Checkbox } from '@/shared/ui/checkbox'

/** Columna de casillas. Las filas que no se pueden elegir salen bloqueadas, con el motivo. */
export function createSelectColumn<T>(disabledHint: string): ColumnDef<T> {
  return {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        aria-label="Elegir todas las de esta página"
        disabled={!table.getRowModel().rows.some((row) => row.getCanSelect())}
        checked={
          table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
      />
    ),
    cell: ({ row }) => (
      <span title={row.getCanSelect() ? undefined : disabledHint}>
        <Checkbox
          aria-label="Elegir fila"
          disabled={!row.getCanSelect()}
          checked={row.getIsSelected()}
          onCheckedChange={(checked) => row.toggleSelected(checked === true)}
        />
      </span>
    ),
  }
}
