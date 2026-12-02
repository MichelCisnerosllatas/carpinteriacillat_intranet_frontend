import type { Currency } from '@/shared/ui/dashboard'
import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'

// Contrato Reportes V3 — GET /v1/intranet/reports/{report}
//                         GET /v1/intranet/reports/{report}/detail/{id}

export type ReportKey =
  | 'sales-register'
  | 'sales-by-client'
  | 'sales-by-product'
  | 'receivables'
  | 'payments'
  | 'proformas'
  | 'contact-messages'
  | 'sales-by-seller'

export type ReportFormat = 'json' | 'xlsx' | 'pdf'
export type ReportFileFormat = Exclude<ReportFormat, 'json'>

/** Tipo de dato de una columna / KPI / campo: decide cómo se formatea en pantalla. */
export type ReportValueType = 'text' | 'money' | 'number' | 'date' | 'percent'

// Parámetros de la consulta (§2 y §3). Solo se envían los que el reporte admite
// (ver buildReportParams): un filtro que el reporte no usa NO se manda.
export type ReportRequestDto = {
  /** Se omite en Cuentas por cobrar: el backend lo ignora (saldo actual). */
  date_from?: string
  date_to: string
  /** No aplica a Mensajes de contacto. */
  currency?: Currency
  client_id?: number
  status?: string
  /** Solo lo respeta el backend con sales.view_all (proformas: proformas.view_all). */
  user_id?: number
  /** Se serializa como branch_ids[]=1&branch_ids[]=2 (el backend rechaza "1,2"). */
  branch_ids?: number[]
  /** Solo claves "ps:{id}" del dashboard: los ítems libres no tienen id. */
  product_service_id?: number
  category_id?: number
  payment_method?: string
  project_type?: string
  /** V4: solo sales-register (PENDIENTE | PARCIAL | PAGADO, estado de pago ACTUAL). */
  payment_status?: string
  /** V4: solo proformas (accepted_or_converted | converted_with_sale | accepted_without_sale). */
  stage?: string
  /** Activan la paginación del backend (per_page 1–500). */
  page?: number
  per_page?: number
  format?: ReportFormat
}

export type ReportColumnDto = {
  key: string
  label: string
  type: ReportValueType
}

export type ReportKpiDto = {
  key: string
  label: string
  /** null = sin registros o sin base para calcular (nunca se inventa 0). */
  value: number | string | null
  type: ReportValueType
}

export type ReportChartType = 'line' | 'bar' | 'bar_horizontal' | 'donut' | 'funnel'

export type ReportChartSeriesDto = {
  key: string
  label: string
  type: ReportValueType
}

export type ReportChartDto = {
  key: string
  title: string
  subtitle?: string | null
  type: ReportChartType
  /** Campo de cada fila de `data` que se usa como eje X / nombre de la categoría. */
  x_key: string
  series: ReportChartSeriesDto[]
  /**
   * Vacío ([]) cuando no hay datos: en ese caso el gráfico NO se pinta.
   * Las donas por estado / método / tipo traen además `key` en cada punto (valor del filtro).
   */
  data: Record<string, string | number | null>[]
}

/** A qué módulo pertenece la fila, para el botón "Ver" (👁). */
export type ReportLinkType = 'sale' | 'proforma' | 'contact_message' | 'client' | 'user'

export type ReportRowLinkDto = { type: ReportLinkType; id: number } | null

// Cada fila es un objeto { [column.key]: valor } más `id` (para el detalle) y `link`.
// Los montos pueden venir como number o string.
export type ReportRowDto = {
  /** 0 = "Cliente varios", "Sin vendedor" o ítem libre. */
  id?: number
  link?: ReportRowLinkDto
  [columnKey: string]: string | number | boolean | null | ReportRowLinkDto | undefined
}

/** Totales de la tabla: solo las columnas que tiene sentido sumar. */
export type ReportTotalsDto = Record<string, number | string | null>

/** Filtros que el backend APLICÓ de verdad (alcance de vendedor/sucursal ya resuelto). */
export type ReportAppliedFiltersDto = {
  /** null en Cuentas por cobrar (saldo actual: el "desde" no aplica). */
  date_from: string | null
  date_to: string
  /** null en Mensajes de contacto. */
  currency: Currency | null
  user_id: number | null
  seller_name: string | null
  /** null = todas las sucursales visibles; [] = sucursal fuera del alcance (sin datos). */
  branch_ids: number[] | null
  branch_names: string[] | null
  status?: string
  client_id?: number
  product_service_id?: number
  category_id?: number
  payment_method?: string
  project_type?: string
  payment_status?: string
  stage?: string
}

/** Información de las filas de la tabla (§4). null sin permiso `table`. */
export type ReportTableMetaDto = {
  /** Filas de la consulta completa. */
  total_rows: number
  /** Filas que vinieron en `rows`. */
  returned_rows: number
  paginated: boolean
  page: number | null
  per_page: number | null
  last_page: number | null
  /** Límite sin paginación (5000). */
  max_rows: number
  /** Sin paginación y total_rows > max_rows: faltan filas en `rows`. */
  truncated: boolean
}

export type ReportDataDto = {
  report: ReportKey
  title: string
  filters: ReportAppliedFiltersDto
  /** Qué se suma y con qué fecha. Siempre viene. */
  universe: string
  /** Avisos: diferencias con el dashboard, alcance vacío, metas no comparables... Siempre ≥ 1. */
  notes: string[]
  kpis: ReportKpiDto[]
  charts: ReportChartDto[]
  columns: ReportColumnDto[]
  rows: ReportRowDto[]
  /** Totales GLOBALES de toda la consulta. null sin `table`; {} si el reporte no tiene totales. */
  totals: ReportTotalsDto | null
  /** Suma de las filas devueltas (solo se muestra si hay paginación o truncado). */
  page_totals: ReportTotalsDto | null
  table_meta: ReportTableMetaDto | null
  /** true = cada fila se puede expandir para ver su detalle (false sin report_<slug>.detail). */
  has_detail: boolean
  // ── Solo Cuentas por cobrar ──
  receivable_mode?: 'current'
  /** Fecha del saldo (hoy en Lima). */
  receivable_as_of?: string
  /** Ventas emitidas hasta (= date_to). */
  issued_up_to?: string
}

export type ReportResponseDto = {
  success: boolean
  status: number
  message: string
  data: ReportDataDto
  /** Solo con page / per_page: describen las filas de la tabla. */
  links?: LinksPaginationType
  meta?: MetaPaginationType
}

/** Resultado de una descarga, con los headers X-Report-* (§6). */
export type ReportFileDto = {
  blob: Blob
  fileName: string
  /** null si el backend no los mandó (sin permiso `table`). */
  rowsTotal: number | null
  rowsExported: number | null
  truncated: boolean
}

// ── Detalle de una fila (§7) ──

export type ReportDetailFieldDto = {
  label: string
  value: string | number | null
  type: ReportValueType
}

export type ReportDetailSectionDto = {
  title: string
  columns: ReportColumnDto[]
  rows: Record<string, string | number | null>[]
  totals?: ReportTotalsDto
}

export type ReportDetailDto = {
  title: string
  subtitle?: string | null
  fields: ReportDetailFieldDto[]
  sections: ReportDetailSectionDto[]
}

export type ReportDetailResponseDto = {
  success: boolean
  status: number
  message: string
  data: ReportDetailDto
}
