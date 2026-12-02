import type { DashboardMonthPointBaseDto, MoneyDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type { ProformasKpisDto, ProformasPageHeaderDto } from '../../proformas-common.dto'

// GET /v1/intranet/dashboard/proformas/conversion — "Conversión en ventas" (contrato V4 §5.9).

export type ProformasFunnelStageKey = 'EMITIDAS' | 'ACEPTADAS_O_CONVERTIDAS' | 'CONVERTIDAS_CON_VENTA'

export type ProformasFunnelStageDto = {
  stage: ProformasFunnelStageKey
  label: string
  count: number
  pct_of_issued: PercentDto
  /** Solo en la última etapa (convertidas / aceptadas). */
  pct_of_accepted: PercentDto
}

export type ProformasFunnelDto = {
  base: string
  /** false → mostrar "Dato inconsistente: revisar estados" y no forzar el embudo. */
  is_consistent: boolean
  stages: ProformasFunnelStageDto[]
}

export type ConversionCohortMonthDto = DashboardMonthPointBaseDto & {
  issued_count: number | null
  quoted_total: MoneyDto | null
  converted_count: number | null
  linked_sales_count: number | null
  linked_sales_total: MoneyDto | null
  /** null = mes sin emitidas o futuro. */
  conversion_rate_pct: PercentDto
}

export type ConversionCohortsDto = {
  year: number
  basis: string
  months: ConversionCohortMonthDto[]
  totals: { issued_count: number; converted_count: number; conversion_rate_pct: PercentDto }
}

export type ProformasConversionPageDto = ProformasPageHeaderDto & {
  kpis?: PageBlock<ProformasKpisDto>
  conversion_cohorts?: PageBlock<ConversionCohortsDto>
  funnel?: PageBlock<ProformasFunnelDto>
}
