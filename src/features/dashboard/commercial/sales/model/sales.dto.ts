import type { DashboardMonthPointBaseDto, DateDto, MoneyDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type { CommercialGoalDto, CommercialPageHeaderDto, CommercialTopProductsDto } from '../../commercial-common.dto'

// GET /v1/intranet/dashboard/commercial/sales — "Resumen de ventas" (contrato V4 §5.1 + V5 §4 + V6 §1).

export type CommercialSalesKpisDto = {
  sales_total: MoneyDto
  sales_count: number
  previous_total: MoneyDto
  previous_count: number
  /** null = el periodo anterior vendió 0 (no hay porcentaje posible). */
  growth_pct: PercentDto
  last_year_total: MoneyDto
  last_year_count: number
  growth_vs_last_year_pct: PercentDto
}

/** Cobros y saldo (se quedan en esta página aunque ya no exista "Cobranzas", V5 §1). */
export type CommercialCollectionsKpisDto = {
  collected_total: MoneyDto
  /** Saldo ACTUAL a hoy (no histórico): no depende del año/mes elegidos. */
  receivable_total: MoneyDto
  receivable_sales_count: number
  receivable_mode: 'current'
  receivable_as_of: DateDto
  receivable_note: string
  /** Saldos negativos (cobrado de más): informativo, no resta deuda. */
  credit_total: MoneyDto
  credit_sales_count: number
}

export type CommercialLatestSaleDto = {
  id: number
  code: string
  client_name: string
  issue_date: DateDto
  total: MoneyDto
  /** Saldo actual. */
  balance: MoneyDto
  status: string
  status_label: string
  payment_status: string
  payment_status_label: string
}

export type CommercialLatestSalesDto = {
  limit: number
  items: CommercialLatestSaleDto[]
}

// ── Serie anual (bloque annual_sales) ──────────────────────────────────────

export type AnnualSalesMonthDto = DashboardMonthPointBaseDto & {
  /** null en meses futuros (no transcurrido) o antes del primer registro. */
  sales_total: MoneyDto | null
  sales_count: number | null
  /** Siempre con valor: el año anterior ya pasó. */
  previous_year_sales_total: MoneyDto
  previous_year_sales_count: number
  /** SOLO con dashboard_commercial.goal (key ausente sin permiso). null = sin meta ese mes. */
  goal?: MoneyDto | null
  /** SOLO con dashboard_commercial.collections_kpis. null en meses futuros. */
  collected_total?: MoneyDto | null
}

export type AnnualSalesSeriesKey = 'sales' | 'previous_year' | 'goal' | 'collections'

export type AnnualSalesDto = {
  year: number
  selected_month: number | null
  series_available: AnnualSalesSeriesKey[]
  /** null si el rol no tiene el widget goal. */
  goal_scope: string | null
  goal_comparable: boolean | null
  months: AnnualSalesMonthDto[]
  totals: { sales_total: MoneyDto; sales_count: number }
}

// ── Serie diaria (bloque daily_sales) ──────────────────────────────────────

export type DailySalesDayDto = {
  date: DateDto
  day: number
  label: string
  is_future: boolean
  is_selected: boolean
  /** V5 §3: día anterior al primer registro (no se dibuja). */
  before_start?: boolean
  sales_total: MoneyDto | null
  sales_count: number | null
}

export type DailySalesDto = {
  year: number
  month: number
  month_label: string
  days_in_month: number
  selected_day: number | null
  days: DailySalesDayDto[]
  totals: { sales_total: MoneyDto; sales_count: number }
}

// ── Crecimiento mes a mes (bloque sales_growth, V5 §4) ─────────────────────

/** up = sube · down = baja · flat = |%| < 0.05 · null = sin comparación. */
export type SalesGrowthDirection = 'up' | 'down' | 'flat'

/** first_month = el mes anterior es antes del primer registro · no_base = el mes anterior vendió 0. */
export type SalesGrowthReason = 'first_month' | 'no_base'

export type SalesGrowthMonthRefDto = {
  /** "YYYY-MM" */
  month: string
  label: string
  total: MoneyDto
  date_from: DateDto
  date_to: DateDto
}

export type SalesGrowthPointDto = {
  /** "YYYY-MM" (puede ser de otro año: la serie va del primer registro al mes de corte). */
  month: string
  label: string
  total: MoneyDto
  /** V6 §1.1: total del mes − total del mes anterior (puede ser negativo). null solo en el primer mes. */
  difference: MoneyDto | null
  growth_pct: PercentDto
  direction: SalesGrowthDirection | null
  reason: SalesGrowthReason | null
  /** V5 §3: el backend lo manda en false (la serie ya empieza en el primer registro). */
  before_start?: boolean
}

/**
 * Bloque sales_growth. Sin ventas en el alcance el backend manda SOLO `meta` con
 * availability "unavailable" + motivo (useBlockView lo muestra como "no disponible").
 * Con día elegido compara el mes de ese día. El último punto de `monthly` repite current/previous.
 */
export type SalesGrowthDto = {
  /** Mes elegido (o el mes del corte si no hay mes elegido). */
  current: SalesGrowthMonthRefDto
  /** null si el mes anterior es antes del primer registro. */
  previous: SalesGrowthMonthRefDto | null
  /**
   * V6 §1.1: current.total − previous.total (puede ser negativo). Con base 0 (no_base) SÍ viene
   * (= current.total); solo es null con first_month (no hay mes anterior).
   */
  difference: MoneyDto | null
  /** null si no hay mes anterior o su total es 0. */
  growth_pct: PercentDto
  direction: SalesGrowthDirection | null
  reason: SalesGrowthReason | null
  /** Desde el mes del primer registro hasta el mes de corte (sin meses futuros). */
  monthly: SalesGrowthPointDto[]
}

// ── Lo destacado (bloque sales_highlights, V6 §1.2) ────────────────────────

export type SalesMonthProjectionDto = {
  /** "YYYY-MM" */
  month: string
  label: string
  sold: MoneyDto
  days_elapsed: number
  days_in_month: number
  /** sold / days_elapsed × days_in_month (2 decimales, lo calcula el backend). */
  projected_total: MoneyDto
  /** null sin widget de meta, con filtro de sucursal o sin meta ese mes. */
  goal: MoneyDto | null
  /** null si goal es null o 0. */
  projected_goal_pct: PercentDto
}

export type SalesBestMonthDto = {
  month: string
  label: string
  total: MoneyDto
}

export type SalesMonthlyAverageDto = {
  total: MoneyDto
  /** Meses que entran al promedio (incluye meses en 0). */
  months_count: number
}

export type SalesYearToDateDto = {
  /** 1 ene (o primer registro) → fecha de corte. */
  current: MoneyDto
  /** Mismo tramo del año anterior. null si ese tramo es antes del primer registro. */
  previous: MoneyDto | null
  /** null si previous es null. */
  difference: MoneyDto | null
  /** null si previous es null o 0. */
  growth_pct: PercentDto
  /** false → no se muestra la comparación con el año anterior. */
  previous_has_sales: boolean
}

/**
 * Bloque sales_highlights (mismo widget que annual_sales). Sin ventas hasta el corte llega SOLO
 * con `meta` en "unavailable" (useBlockView lo entrega como no disponible).
 */
export type SalesHighlightsDto = {
  /** null si el mes comparado (el elegido o el del corte) NO está en curso. */
  month_projection: SalesMonthProjectionDto | null
  /** null si no hay ventas en el año. */
  best_month: SalesBestMonthDto | null
  /** null si no hay registros. */
  monthly_average: SalesMonthlyAverageDto | null
  year_to_date: SalesYearToDateDto
}

// ── Respuesta de la página ─────────────────────────────────────────────────

export type CommercialSalesPageDto = CommercialPageHeaderDto & {
  sales_kpis?: PageBlock<CommercialSalesKpisDto>
  collections_kpis?: PageBlock<CommercialCollectionsKpisDto>
  goal?: PageBlock<CommercialGoalDto>
  annual_sales?: PageBlock<AnnualSalesDto>
  sales_growth?: PageBlock<SalesGrowthDto>
  daily_sales?: PageBlock<DailySalesDto>
  latest_sales?: PageBlock<CommercialLatestSalesDto>
  /** V6 §1.2 */
  sales_highlights?: PageBlock<SalesHighlightsDto>
  /** V6 §1.3: mismo bloque que en Productos; aquí se muestran 3 filas. */
  top_products?: PageBlock<CommercialTopProductsDto>
}
