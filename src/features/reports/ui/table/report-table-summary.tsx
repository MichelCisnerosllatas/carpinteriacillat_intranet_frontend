import { TriangleAlert } from 'lucide-react'
import { formatNumber } from '@/shared/ui/dashboard'
import type { ReportTableMetaDto } from '../../model/report.dto'

type Props = {
  meta: ReportTableMetaDto
}

// "Mostrando X–Y de N registros" y, si el backend recortó las filas, el aviso de truncado.
export function ReportTableSummary({ meta }: Props) {
  const from = meta.paginated && meta.page && meta.per_page ? (meta.page - 1) * meta.per_page + 1 : 1
  const to = from + meta.returned_rows - 1

  return (
    <div className='flex flex-col gap-2'>
      <p className='text-muted-foreground text-sm'>
        {meta.returned_rows === meta.total_rows
          ? `${formatNumber(meta.total_rows)} registros`
          : `Mostrando ${formatNumber(from)}–${formatNumber(to)} de ${formatNumber(meta.total_rows)} registros`}
      </p>

      {/* Sin paginación el backend devuelve hasta max_rows filas; los totales siguen siendo de TODAS. */}
      {meta.truncated && (
        <p className='flex items-start gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-xs text-amber-800 dark:text-amber-300'>
          <TriangleAlert className='mt-0.5 h-3.5 w-3.5 shrink-0' />
          Se muestran {formatNumber(meta.returned_rows)} de {formatNumber(meta.total_rows)} registros. Los totales son de
          las {formatNumber(meta.total_rows)} filas.
        </p>
      )}
    </div>
  )
}
