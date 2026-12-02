import { isValidRange } from '@/shared/ui/dashboard'
import { REPORTS, reportUsesFilter, type ReportFilterKey } from '../data/reports.config'
import type { ReportKey, ReportRequestDto } from '../model/report.dto'
import type { ReportFiltersState, ReportPagination } from '../model/report-filters'

/**
 * ¿Las fechas están listas para consultar?
 * - Rango: ambas fechas y en orden.
 * - Cuentas por cobrar: basta "emitidas hasta" (el "desde" no existe en ese reporte).
 */
export function isReportPeriodReady(report: ReportKey, filters: ReportFiltersState): boolean {
  if (REPORTS[report].dateMode === 'issued_up_to') return Boolean(filters.period.dateTo)
  return isValidRange(filters.period)
}

/**
 * Parámetros del API para la pantalla, la exportación y el detalle.
 * Regla del contrato (§3): se envían SOLO los filtros que el reporte admite; un filtro que
 * el reporte no usa no se manda (el backend lo ignoraría y no aparecería en `filters`).
 * `pagination` = null para exportar y para el detalle (el archivo lleva todas las filas).
 */
export function buildReportParams(
  report: ReportKey,
  filters: ReportFiltersState,
  pagination: ReportPagination | null
): ReportRequestDto {
  const config = REPORTS[report]
  const uses = (filter: ReportFilterKey) => reportUsesFilter(report, filter)

  const params: ReportRequestDto = { date_to: filters.period.dateTo }

  // Cuentas por cobrar es saldo actual: el backend ignora date_from, así que no se envía.
  if (config.dateMode === 'range') params.date_from = filters.period.dateFrom
  if (config.usesCurrency) params.currency = filters.period.currency

  if (uses('client') && filters.clientId) params.client_id = filters.clientId
  if (uses('seller') && filters.sellerId) params.user_id = filters.sellerId
  if (uses('branches') && filters.branchIds.length > 0) params.branch_ids = filters.branchIds
  if (uses('status') && filters.status) params.status = filters.status
  if (uses('product') && filters.productServiceId) params.product_service_id = filters.productServiceId
  if (uses('category') && filters.categoryId) params.category_id = filters.categoryId
  if (uses('payment_method') && filters.paymentMethod) params.payment_method = filters.paymentMethod
  if (uses('project_type') && filters.projectType) params.project_type = filters.projectType
  if (uses('payment_status') && filters.paymentStatus) params.payment_status = filters.paymentStatus
  if (uses('stage') && filters.stage) params.stage = filters.stage

  if (pagination) {
    params.page = pagination.page
    params.per_page = pagination.perPage
  }

  return params
}
