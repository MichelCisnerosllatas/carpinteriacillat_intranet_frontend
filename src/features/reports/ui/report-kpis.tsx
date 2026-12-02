'use client'

import { Coins, Hash, Percent, type LucideIcon } from 'lucide-react'
import { KpiCard, type Currency } from '@/shared/ui/dashboard'
import { formatReportCell } from '../lib/format-cell'
import type { ReportKpiDto, ReportValueType } from '../model/report.dto'

// Ícono según el tipo de dato: así no hace falta configurar un ícono por cada KPI.
const KPI_ICONS: Partial<Record<ReportValueType, LucideIcon>> = {
  money: Coins,
  percent: Percent,
}

type Props = {
  kpis: ReportKpiDto[]
  currency: Currency
}

// Por qué un KPI viene null: un porcentaje sin base o un promedio sin registros (nunca se inventa 0).
function getEmptyReason(kpi: ReportKpiDto): string | undefined {
  if (kpi.value !== null) return undefined
  return kpi.type === 'percent' ? 'Sin base para calcular' : 'Sin registros'
}

// Fila de indicadores del reporte. Los KPIs vienen ya calculados por el backend (totales globales).
export function ReportKpis({ kpis, currency }: Props) {
  if (kpis.length === 0) return null

  return (
    <div className='grid grid-cols-2 gap-3 lg:grid-cols-4 2xl:grid-cols-6'>
      {kpis.map((kpi) => (
        <KpiCard
          key={kpi.key}
          title={kpi.label}
          value={formatReportCell(kpi.value, kpi.type, currency)}
          icon={KPI_ICONS[kpi.type] ?? Hash}
          description={getEmptyReason(kpi)}
        />
      ))}
    </div>
  )
}
