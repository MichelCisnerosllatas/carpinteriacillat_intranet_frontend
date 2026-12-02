import { DATE_RANGE_PRESETS, getPresetRange, toIsoDate, type Currency, type DateRangePreset } from '@/shared/ui/dashboard'
import { REPORTS, reportUsesFilter, type ReportFilterKey } from '../data/reports.config'
import {
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  PROFORMA_STAGE_OPTIONS,
  PROJECT_TYPE_OPTIONS,
  findOption,
} from '../data/report-options'
import type { ReportKey } from '../model/report.dto'
import type { ReportFiltersState, ReportPagination } from '../model/report-filters'

// Lectura y escritura de los filtros en la URL de la página (/reports/<slug>?...).
// Los nombres son los MISMOS que la API (contrato Reportes V3 §8) más `preset`, que es de la UI:
//   date_from, date_to, currency, user_id, branch_ids, client_id, status, product_service_id,
//   category_id, payment_method, project_type, payment_status (V4), stage (V4), page, per_page.
// La URL nunca amplía el alcance: el backend vuelve a validar vendedor y sucursales.

export type ReportSearchParams = Record<string, string | string[] | undefined>

export const DEFAULT_PER_PAGE = 50
export const PER_PAGE_OPTIONS = [25, 50, 100, 200]
/** Máximo que acepta el backend (per_page > 500 → 422). */
const MAX_PER_PAGE = 500

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

const isIsoDate = (value: string | undefined): value is string => Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value))

/** Entero positivo o null ("abc", "0" y "-3" no son ids válidos). */
function toPositiveInt(value: string | undefined): number | null {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 ? number : null
}

/** Sucursales: acepta "1,2" (enlaces del dashboard) y también ?branch_ids[]=1&branch_ids[]=2. */
function parseBranchIds(search: ReportSearchParams): number[] {
  const raw = [search.branch_ids, search['branch_ids[]']].flatMap((value) => (Array.isArray(value) ? value : [value]))
  const ids = raw
    .flatMap((value) => (value ?? '').split(','))
    .map((value) => toPositiveInt(value.trim()))
    .filter((id): id is number => id !== null)
  return [...new Set(ids)]
}

/** Filtros por defecto: este mes, soles, sin filtros específicos. */
export function createDefaultReportFilters(): ReportFiltersState {
  return {
    period: { preset: 'this_month', currency: 'PEN', ...getPresetRange('this_month') },
    clientId: null,
    sellerId: null,
    branchIds: [],
    status: null,
    productServiceId: null,
    categoryId: null,
    paymentMethod: null,
    projectType: null,
    paymentStatus: null,
    stage: null,
  }
}

/**
 * URL → filtros de la pantalla. Solo se leen los filtros que el reporte admite; el resto se
 * ignora (no se simula un filtro que el backend no aplica).
 */
export function parseReportUrl(
  report: ReportKey,
  search: ReportSearchParams
): { filters: ReportFiltersState; pagination: ReportPagination } {
  const config = REPORTS[report]
  const uses = (filter: ReportFilterKey) => reportUsesFilter(report, filter)
  const filters = createDefaultReportFilters()

  // ── Periodo ──
  const dateFrom = first(search.date_from)
  const dateTo = first(search.date_to)
  const presetParam = first(search.preset)
  const preset = DATE_RANGE_PRESETS.find((item) => item.value === presetParam)?.value as DateRangePreset | undefined

  if (config.dateMode === 'issued_up_to') {
    // Cuentas por cobrar: solo "emitidas hasta" (por defecto hoy). Un date_from viejo se ignora.
    filters.period = { ...filters.period, preset: 'custom', dateFrom: '', dateTo: isIsoDate(dateTo) ? dateTo : toIsoDate(new Date()) }
  } else if (isIsoDate(dateFrom) && isIsoDate(dateTo)) {
    // Fechas explícitas (enlaces del dashboard): 'custom' para que ningún preset las recalcule.
    filters.period = { ...filters.period, preset: 'custom', dateFrom, dateTo }
  } else if (preset && preset !== 'custom') {
    filters.period = { ...filters.period, preset, ...getPresetRange(preset) }
  }

  const currency = first(search.currency)
  if (currency === 'PEN' || currency === 'USD') filters.period.currency = currency as Currency

  // ── Filtros específicos (solo si el reporte los admite) ──
  if (uses('client')) filters.clientId = toPositiveInt(first(search.client_id))
  if (uses('seller')) filters.sellerId = toPositiveInt(first(search.user_id))
  if (uses('branches')) filters.branchIds = parseBranchIds(search)
  if (uses('status')) filters.status = findOption(config.statusOptions ?? [], first(search.status))?.value ?? null
  if (uses('product')) filters.productServiceId = toPositiveInt(first(search.product_service_id))
  if (uses('category')) filters.categoryId = toPositiveInt(first(search.category_id))
  if (uses('payment_method')) {
    filters.paymentMethod = findOption(PAYMENT_METHOD_OPTIONS, first(search.payment_method))?.value ?? null
  }
  if (uses('project_type')) {
    filters.projectType = findOption(PROJECT_TYPE_OPTIONS, first(search.project_type))?.value ?? null
  }
  // V4: enlaces del dashboard (dona de estados de pago, embudo y oportunidades). Valor inválido = se ignora.
  if (uses('payment_status')) {
    filters.paymentStatus = findOption(PAYMENT_STATUS_OPTIONS, first(search.payment_status))?.value ?? null
  }
  if (uses('stage')) filters.stage = findOption(PROFORMA_STAGE_OPTIONS, first(search.stage))?.value ?? null

  // ── Paginación ──
  const perPage = toPositiveInt(first(search.per_page))
  const pagination: ReportPagination = {
    page: toPositiveInt(first(search.page)) ?? 1,
    perPage: perPage ? Math.min(perPage, MAX_PER_PAGE) : DEFAULT_PER_PAGE,
  }

  return { filters, pagination }
}

/** Filtros de la pantalla → query de la URL (para compartir el enlace o volver atrás). */
export function buildReportUrlQuery(
  report: ReportKey,
  filters: ReportFiltersState,
  pagination: ReportPagination
): string {
  const config = REPORTS[report]
  const query = new URLSearchParams()
  const { period } = filters

  if (config.dateMode === 'range') {
    query.set('preset', period.preset)
    query.set('date_from', period.dateFrom)
  }
  query.set('date_to', period.dateTo)
  if (config.usesCurrency) query.set('currency', period.currency)

  if (filters.clientId) query.set('client_id', String(filters.clientId))
  if (filters.sellerId) query.set('user_id', String(filters.sellerId))
  if (filters.branchIds.length > 0) query.set('branch_ids', filters.branchIds.join(','))
  if (filters.status) query.set('status', filters.status)
  if (filters.productServiceId) query.set('product_service_id', String(filters.productServiceId))
  if (filters.categoryId) query.set('category_id', String(filters.categoryId))
  if (filters.paymentMethod) query.set('payment_method', filters.paymentMethod)
  if (filters.projectType) query.set('project_type', filters.projectType)
  if (filters.paymentStatus) query.set('payment_status', filters.paymentStatus)
  if (filters.stage) query.set('stage', filters.stage)

  if (pagination.page > 1) query.set('page', String(pagination.page))
  if (pagination.perPage !== DEFAULT_PER_PAGE) query.set('per_page', String(pagination.perPage))

  return query.toString()
}
