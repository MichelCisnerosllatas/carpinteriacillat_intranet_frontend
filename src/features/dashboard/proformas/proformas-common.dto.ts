import type { DateDto, MoneyDto, PercentDto } from '../shared/model/dashboard-common.dto'
import type { DashboardPageBaseDto } from '../shared/model/dashboard-page.dto'

// Tipos que comparten VARIAS páginas del grupo Proformas (cabecera y bloque `kpis`, que usan
// Resumen y Conversión). Lo que usa una sola página vive en <página>/model/.

export type ProformasDefinitionsDto = {
  cohort: string
  conversion: string
  acceptance: string
  flow: string
  opportunities?: string
}

/** Cabecera común de las páginas de Proformas (contrato V4 §4). */
export type ProformasPageHeaderDto = DashboardPageBaseDto & {
  definitions: ProformasDefinitionsDto
}

export type ProformasPendingDto = {
  count: number
  total: MoneyDto
  as_of: DateDto
  label: string
}

export type ProformasConvertedDto = {
  /** Proformas ÚNICAS de la cohorte con al menos una venta válida. */
  proformas_count: number
  sales_count: number
  /** Valor de venta real (distinto del cotizado). */
  sales_total: MoneyDto
  as_of: DateDto
}

export type ProformasKpisDto = {
  issued_count: number
  quoted_total: MoneyDto
  cancelled_count: number
  cancelled_total: MoneyDto
  /** Pendientes vigentes HOY: no depende de año/mes/día. */
  pending: ProformasPendingDto
  converted: ProformasConvertedDto
  /** converted.proformas_count / issued_count × 100; null sin proformas emitidas. */
  conversion_rate_pct: PercentDto
  /** (aceptadas + convertidas por estado actual) / issued_count × 100. */
  acceptance_rate_pct: PercentDto
  accepted_or_converted_count: number
  /** CONVERTIDA sin venta válida: inconsistencia a auditar, no cuenta como conversión. */
  converted_without_sale_count: number
}
