import { cn } from '@/shared/lib/utils'
import type { Currency } from '@/shared/ui/dashboard'
import { formatReportCell, isNumericColumn } from '../../lib/format-cell'
import type { ReportColumnDto, ReportTotalsDto } from '../../model/report.dto'

type Props = {
  label: string
  columns: ReportColumnDto[]
  totals: ReportTotalsDto
  currency: Currency
  /** Columnas antes de los datos (acciones y #). La etiqueta va en la última de ellas. */
  leadingCells: number
  /** Fila principal (TOTALES) en negrita; el subtotal de página va más tenue. */
  emphasis?: boolean
}

// Fila de totales al pie de la tabla de escritorio. Solo se llenan las columnas que vienen en `totals`.
export function ReportTotalsRow({ label, columns, totals, currency, leadingCells, emphasis = false }: Props) {
  return (
    <tr className={cn('border-t', emphasis ? 'font-semibold' : 'text-muted-foreground text-xs')}>
      {leadingCells > 1 && <td colSpan={leadingCells - 1} />}
      <td className='px-3 py-2.5 text-xs whitespace-nowrap'>{label}</td>
      {columns.map((column) => (
        <td
          key={column.key}
          className={cn('px-3 py-2.5 whitespace-nowrap', isNumericColumn(column.type) && 'text-right tabular-nums')}
        >
          {column.key in totals ? formatReportCell(totals[column.key], column.type, currency) : ''}
        </td>
      ))}
    </tr>
  )
}
