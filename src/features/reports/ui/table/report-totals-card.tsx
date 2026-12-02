import { cn } from '@/shared/lib/utils'
import type { Currency } from '@/shared/ui/dashboard'
import { formatReportCell } from '../../lib/format-cell'
import type { ReportColumnDto, ReportTotalsDto } from '../../model/report.dto'

type Props = {
  title: string
  columns: ReportColumnDto[]
  totals: ReportTotalsDto
  currency: Currency
  emphasis?: boolean
}

// Totales en el celular (la tabla se muestra como tarjetas).
export function ReportTotalsCard({ title, columns, totals, currency, emphasis = false }: Props) {
  const totalColumns = columns.filter((column) => column.key in totals)
  if (totalColumns.length === 0) return null

  return (
    <div className={cn('rounded-xl border p-3', emphasis ? 'bg-muted' : 'bg-muted/40')}>
      <p className='mb-1.5 text-xs font-semibold uppercase'>{title}</p>
      <dl className='grid grid-cols-2 gap-x-3 gap-y-1.5'>
        {totalColumns.map((column) => (
          <div key={column.key}>
            <dt className='text-muted-foreground text-[11px]'>{column.label}</dt>
            <dd className={cn('text-sm tabular-nums', emphasis && 'font-semibold')}>
              {formatReportCell(totals[column.key], column.type, currency)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
