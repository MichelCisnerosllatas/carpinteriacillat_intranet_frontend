import type { DashboardComparisonDto, DateDto, MoneyDto, PercentDto } from '../shared/model/dashboard-common.dto'
import type { DashboardPageBaseDto } from '../shared/model/dashboard-page.dto'

// Tipos que comparten VARIAS páginas del grupo Comercial (cabecera y meta del mes).
// Lo que usa una sola página vive en <página>/model/.

/** Textos de definición que el backend manda para rotular universos y fechas. */
export type CommercialDefinitionsDto = {
  sales_universe: string
  sales_date: string
  collections: string
  lines_universe: string
}

/** Cabecera común de las páginas Comerciales (contrato V4 §4). */
export type CommercialPageHeaderDto = DashboardPageBaseDto & {
  comparison: DashboardComparisonDto
  year_over_year: DashboardComparisonDto
  definitions: CommercialDefinitionsDto
}

/** Meta del mes (bloque `goal`): la usan Resumen de ventas y Metas. */
export type CommercialGoalDto = {
  year: number
  month: number
  month_label: string
  note: string
  scope: string
  achieved_from: DateDto
  achieved_until: DateDto
  is_month_closed: boolean
  /** null = "Sin meta" (entonces progress/remaining/excess también son null). */
  amount: MoneyDto | null
  achieved: MoneyDto
  /** Puede superar 100 (la barra se limita a 100 %, la cifra no). */
  progress_pct: PercentDto
  remaining: MoneyDto | null
  excess: MoneyDto | null
  /** false con filtro de sucursal: la meta no tiene sucursal y no se puede comparar. */
  comparable: boolean
  not_comparable_reason: string | null
}

// ── Ranking de productos (bloque top_products) ─────────────────────────────
// Lo usan Productos (top 10) y Resumen de ventas (top 3, contrato V6 §1.3).

/** 'product' | 'service' (catálogo) u 'other' (ítem libre). Se tipa string por si aparece un tipo nuevo. */
export type CommercialProductType = string

export type CommercialTopProductDto = {
  /** Identidad estable: "ps:{id}" (catálogo) o "free:{md5}" (ítem libre, NO es product_service_id). */
  key: string
  product_service_id: number | null
  name: string
  type: CommercialProductType
  type_label: string
  unit: string | null
  mixed_units: boolean
  /** null si se vendió en unidades distintas. */
  quantity: MoneyDto | null
  total: MoneyDto
  share_pct: PercentDto
}

export type CommercialTopProductsDto = {
  basis: string
  lines_total: MoneyDto
  limit: number
  /** Solo si se envió category_id: el ranking y lines_total son de esa categoría. */
  category_id?: number
  items: CommercialTopProductDto[]
}
