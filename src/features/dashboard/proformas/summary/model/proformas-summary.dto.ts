import type { DashboardMonthPointBaseDto, DateDto, MoneyDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type { ProformasKpisDto, ProformasPageHeaderDto } from '../../proformas-common.dto'

// GET /v1/intranet/dashboard/proformas/summary — "Resumen de proformas" (contrato V4 §5.7).

export type ProformasMonthDto = DashboardMonthPointBaseDto & {
  /** Cohorte por mes de EMISIÓN de la proforma. */
  quoted_total: MoneyDto | null
  quoted_count: number | null
  /** Flujo: ventas vinculadas por mes de EMISIÓN DE LA VENTA (no es tasa de conversión). */
  sales_from_proformas_total: MoneyDto | null
  sales_from_proformas_count: number | null
}

export type ProformasMonthlyDto = {
  year: number
  flow_note: string
  months: ProformasMonthDto[]
}

export type ProformasStatusItemDto = {
  /** Estado EFECTIVO: PENDIENTE vencida se informa como VENCIDA. */
  status: string
  label: string
  count: number
  total: MoneyDto
  /** count / total_count × 100. */
  pct: PercentDto
}

export type ProformasByStatusDto = {
  universe: string
  as_of: DateDto
  total_count: number
  items: ProformasStatusItemDto[]
  /** Anuladas: fuera del universo comercial, se informan aparte. */
  cancelled: { count: number; total: MoneyDto }
}

export type ProformasSummaryPageDto = ProformasPageHeaderDto & {
  kpis?: PageBlock<ProformasKpisDto>
  monthly?: PageBlock<ProformasMonthlyDto>
  by_status?: PageBlock<ProformasByStatusDto>
}
