'use client'

import { CalendarClock } from 'lucide-react'
import type { DashboardCalendarPeriodDto, DashboardComparisonDto } from '../../model/dashboard-common.dto'
import { formatDate, formatDateRange } from '../../lib/formatters'

type Props = {
  /** Periodo EFECTIVO que aplicó el backend (no el que se pidió). undefined mientras carga. */
  period: DashboardCalendarPeriodDto | undefined
  /** Solo en Comercial: periodo con el que se comparan las variaciones. */
  comparison?: DashboardComparisonDto
}

// Línea con el rango aplicado y la FECHA DE CORTE visible (spec §3: "filtros visibles y fecha
// de corte explícita"), más la comparación y el alcance de sucursales si corresponde.
export function DashboardPeriodInfo({ period, comparison }: Props) {
  if (!period) return null

  return (
    <div className='text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs'>
      <span className='flex items-center gap-1.5'>
        <CalendarClock className='h-3.5 w-3.5' />
        <span>
          Periodo: <strong className='text-foreground'>{formatDateRange(period.date_from, period.date_to)}</strong>
        </span>
      </span>
      <span>
        Fecha de corte: <strong className='text-foreground'>{formatDate(period.as_of)}</strong>
        {period.is_partial && ' (periodo en curso)'}
      </span>
      {comparison && (
        <span>
          Comparado con: {comparison.label} ({formatDateRange(comparison.date_from, comparison.date_to)})
        </span>
      )}
      {period.branch_ids !== null && period.branch_ids.length === 0 ? (
        // Intersección vacía: el backend devuelve sin datos (nunca "todas las sucursales").
        <span className='text-destructive'>Las sucursales elegidas no están en tu alcance: no hay datos.</span>
      ) : (
        period.branch_names && <span>Sucursales: {period.branch_names}</span>
      )}
      {period.scope_note && <span>{period.scope_note}</span>}
    </div>
  )
}
