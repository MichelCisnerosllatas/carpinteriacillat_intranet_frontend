'use client'

import { FileSpreadsheet, FileText, Loader2 } from 'lucide-react'
import { IconButton } from '@/shared/ui/icon-button'
import { formatNumber } from '@/shared/ui/dashboard'
import { toastError, toastSuccess, toastWarning } from '@/shared/lib/toast'
import type { ReportFileFormat } from '../model/report.dto'
import { useReportStore } from '../stores/useReportStore'

const FORMAT_LABELS: Record<ReportFileFormat, string> = { xlsx: 'Excel', pdf: 'PDF' }

// Un header que no vino no se muestra como 0.
const formatCount = (value: number | null) => (value === null ? '—' : formatNumber(value))

// Botones solo ícono para exportar con los MISMOS filtros de la pantalla. Quien los monta ya
// revisó report_<slug>.export (permiso independiente de ver el reporte).
export function ReportExportButtons({ disabled = false }: { disabled?: boolean }) {
  const exporting = useReportStore((s) => s.exporting)
  const exportFile = useReportStore((s) => s.exportFile)

  const handleExport = async (format: ReportFileFormat) => {
    const result = await exportFile(format)
    if (!result.ok) {
      toastError('No se pudo exportar el reporte', result.message)
      return
    }
    // Headers X-Report-*: el archivo puede ser parcial si la consulta supera el límite del backend.
    if (result.truncated) {
      toastWarning(
        `Archivo ${FORMAT_LABELS[format]} PARCIAL`,
        `Se exportaron ${formatCount(result.rowsExported)} de ${formatCount(result.rowsTotal)} filas. ` +
          'Los totales del archivo son de todas las filas. Acota el rango o filtra para exportar todo.'
      )
      return
    }
    const rows = result.rowsExported !== null ? ` (${formatCount(result.rowsExported)} filas)` : ''
    toastSuccess(`Reporte exportado en ${FORMAT_LABELS[format]}${rows}`)
  }

  const isBusy = disabled || exporting !== null

  return (
    <>
      <IconButton
        className='size-8'
        label='Exportar Excel'
        onClick={() => handleExport('xlsx')}
        disabled={isBusy}
        icon={
          exporting === 'xlsx' ? (
            <Loader2 className='animate-spin' />
          ) : (
            <FileSpreadsheet className='text-emerald-600 dark:text-emerald-400' />
          )
        }
      />
      <IconButton
        className='size-8'
        label='Exportar PDF'
        onClick={() => handleExport('pdf')}
        disabled={isBusy}
        icon={
          exporting === 'pdf' ? <Loader2 className='animate-spin' /> : <FileText className='text-red-600 dark:text-red-400' />
        }
      />
    </>
  )
}
