import { CalendarCheck, Info } from 'lucide-react'
import { formatShortDate } from '@/shared/ui/dashboard'
import type { ReportDataDto } from '../model/report.dto'

type Props = {
  data: Pick<ReportDataDto, 'universe' | 'notes' | 'receivable_mode' | 'receivable_as_of' | 'issued_up_to'>
}

// Qué suma el reporte (`universe`) y sus avisos (`notes`: diferencias con el dashboard,
// alcance vacío, metas no comparables...). Los manda el backend y siempre se muestran.
export function ReportUniverse({ data }: Props) {
  return (
    <div className='bg-muted/40 flex flex-col gap-2 rounded-xl border p-3 text-sm'>
      {/* Cuentas por cobrar: es el saldo de HOY, no un saldo histórico. */}
      {data.receivable_mode === 'current' && data.receivable_as_of && (
        <p className='flex flex-wrap items-center gap-1.5 font-medium'>
          <CalendarCheck className='h-4 w-4 shrink-0' />
          Saldo actual al {formatShortDate(data.receivable_as_of)}
          {data.issued_up_to && (
            <span className='text-muted-foreground font-normal'>
              · ventas emitidas hasta {formatShortDate(data.issued_up_to)}
            </span>
          )}
        </p>
      )}

      <p className='text-muted-foreground flex items-start gap-1.5'>
        <Info className='mt-0.5 h-4 w-4 shrink-0' />
        <span>{data.universe}</span>
      </p>

      {data.notes.length > 0 && (
        <ul className='text-muted-foreground ml-6 list-disc space-y-1 text-xs'>
          {data.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
