'use client'

import { InfoPopover } from '@/shared/ui/info-popover'
import type { DashboardCalendarPeriodDto } from '../../model/dashboard-common.dto'
import type { BlockMetaDto } from '../../model/dashboard-page.dto'
import { describeDenominator } from '../../lib/formula'
import { formatDateRange } from '../../lib/formatters'

type Props = {
  /** `meta` del bloque (trae denominators, comparación y moneda). */
  meta: BlockMetaDto
  /** Key del porcentaje en meta.denominators (ej. "growth_pct", "progress_pct"). */
  field: string
  /** Periodo de la página: de aquí salen los filtros de vendedor y sucursales. */
  period?: DashboardCalendarPeriodDto
  label?: string
  /** Definición extra que se muestra arriba (ej. qué es un "cliente nuevo"). */
  note?: string
}

// ⓘ de un porcentaje (spec V4 §6): numerador, denominador, unidad y fórmula, tal como los manda el
// backend en meta.denominators. Se abre al hacer CLIC (InfoPopover). El periodo y la fecha de corte
// NO se repiten aquí: se muestran una sola vez bajo la barra de filtros (V5 §5).
// Si el backend no manda la entrada (campo omitido por permiso o sin porcentaje) el ícono no se monta.
export function FormulaHint({ meta, field, period, label = 'Cómo se calcula', note }: Props) {
  const denominator = meta.denominators?.[field]
  if (!denominator) return null

  const main = describeDenominator(field, denominator)

  return (
    <InfoPopover label={label}>
      <span className='flex flex-col gap-1'>
        {note && <span>{note}</span>}
        {main && <strong>{main}</strong>}
        <span>{denominator.formula}</span>
        {meta.currency && <span>Moneda: {meta.currency}</span>}
        {meta.comparison && (
          <span>
            Comparado con: {meta.comparison.label} ({formatDateRange(meta.comparison.date_from, meta.comparison.date_to)})
          </span>
        )}
        {period?.seller_name && <span>Vendedor: {period.seller_name}</span>}
        {period?.branch_names && <span>Sucursales: {period.branch_names}</span>}
      </span>
    </InfoPopover>
  )
}
