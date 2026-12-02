import type { DashboardMonthPointBaseDto, MoneyDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type {
  CommercialPageHeaderDto,
  CommercialProductType,
  CommercialTopProductsDto,
} from '../../commercial-common.dto'

// Tipos del ranking de productos: viven en commercial-common.dto (también los usa Resumen de ventas, V6 §1.3).
export type { CommercialProductType, CommercialTopProductDto, CommercialTopProductsDto } from '../../commercial-common.dto'

// GET /v1/intranet/dashboard/commercial/products — "Productos y servicios" (contrato V4 §5.3).

// ── KPI ────────────────────────────────────────────────────────────────────

export type ProductsServiceUnitDto = {
  /** null = sin unidad registrada. */
  unit: string | null
  quantity: MoneyDto
  total: MoneyDto
}

export type ProductsKpisDto = {
  basis: string
  lines_total: MoneyDto
  products_count: number
  services_count: number
  free_items_count: number
  categories_count: number
  /** Servicios agrupados por unidad: nunca se suman unidades distintas. */
  services_by_unit: ProductsServiceUnitDto[]
}

// ── Ranking del periodo y por categoría ───────────────────────────────────

export type CommercialCategoryDto = {
  /** null = "Sin categoría". */
  category_id: number | null
  name: string
  total: MoneyDto
  share_pct: PercentDto
}

export type CommercialByCategoryDto = {
  basis: string
  lines_total: MoneyDto
  items: CommercialCategoryDto[]
  /** Categorías restantes que no entraron al top. */
  others_count: number
}

// ── Evolución de productos (bloque products_trend) ────────────────────────

export type ProductsTrendMetric = 'amount' | 'quantity'

/** Producto del top anual (sin puntos), usado en el selector de series. */
export type ProductsTrendProductDto = {
  key: string
  product_service_id: number | null
  name: string
  type: CommercialProductType
  type_label: string
  unit: string | null
  mixed_units: boolean
  quantity: MoneyDto | null
  total: MoneyDto
}

export type ProductsTrendPointDto = {
  month: string
  month_number: number
  label: string
  is_future: boolean
  /** V5 §3: mes anterior al primer registro (no se dibuja). */
  before_start?: boolean
  amount: MoneyDto | null
  /** null en meses futuros o con unidades mezcladas. */
  quantity: MoneyDto | null
}

export type ProductsTrendSeriesDto = ProductsTrendProductDto & {
  points: ProductsTrendPointDto[]
}

export type ProductsMonthlyWinnerDto = {
  month: string
  month_number: number
  label: string
  is_future: boolean
  before_start?: boolean
  key: string | null
  product_service_id: number | null
  name: string | null
  type: CommercialProductType | null
  amount: MoneyDto | null
}

export type ProductsTrendDto = {
  year: number
  metric: ProductsTrendMetric
  basis: string
  max_series: number
  top_annual: ProductsTrendProductDto[]
  selected_keys: string[]
  /** true solo si todas las series tienen la misma unidad conocida. */
  quantity_comparable: boolean
  series: ProductsTrendSeriesDto[]
  monthly_winners: ProductsMonthlyWinnerDto[]
}

// ── Top recalculado por mes (bloque monthly_top) ──────────────────────────

export type MonthlyTopItemDto = {
  rank: number
  key: string
  product_service_id: number | null
  name: string
  type: string
  type_label: string
  amount: MoneyDto
  share_pct: PercentDto
}

export type MonthlyTopMonthDto = DashboardMonthPointBaseDto & {
  /** null = mes futuro; "0.00" = mes sin ventas. */
  lines_total: MoneyDto | null
  /** null = mes futuro; [] = sin ventas. */
  items: MonthlyTopItemDto[] | null
}

export type MonthlyTopDto = {
  year: number
  limit: number
  basis: string
  months: MonthlyTopMonthDto[]
}

// ── Respuesta de la página ─────────────────────────────────────────────────

export type CommercialProductsPageDto = CommercialPageHeaderDto & {
  products_kpis?: PageBlock<ProductsKpisDto>
  products_trend?: PageBlock<ProductsTrendDto>
  top_products?: PageBlock<CommercialTopProductsDto>
  by_category?: PageBlock<CommercialByCategoryDto>
  monthly_top?: PageBlock<MonthlyTopDto>
}
