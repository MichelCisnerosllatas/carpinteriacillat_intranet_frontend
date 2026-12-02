import type {
  DashboardAnnualPeriodDto,
  DashboardCalendarPeriodDto,
  DashboardCalendarRequestDto,
  DashboardComparisonDto,
  DateDto,
} from './dashboard-common.dto'

// Tipos comunes de una PÁGINA del dashboard (CONTRATO_DASHBOARD_V4 §1–§4 y §6, V5 §3).
// Cada página es un endpoint propio: GET /v1/intranet/dashboard/<grupo>/<página>.

// ── Request ────────────────────────────────────────────────────────────────

/** Filtros de una página: los de calendario + los extras de algunas páginas. */
export type DashboardPageRequestDto = DashboardCalendarRequestDto & {
  /** Subconjunto de bloques de la página (carga independiente). Sin él vienen todos los autorizados. */
  blocks?: string[]
  /** Solo commercial.products: filtra top_products (0 = "Sin categoría"). */
  category_id?: number
  /** Solo commercial.products: métrica de products_trend. */
  metric?: 'amount' | 'quantity'
  /** Solo commercial.products: 0–5 claves "ps:{id}" / "free:{md5}". */
  product_keys?: string[]
}

// ── meta de cada bloque (§4.1) ────────────────────────────────────────────

/**
 * period  → cambia con año/mes/día · year → serie anual (no cambia con mes/día) ·
 * month   → serie diaria (requiere mes) · current → foto de hoy (no depende del periodo).
 */
export type BlockDependsOn = 'period' | 'year' | 'month' | 'current'

export type BlockAvailabilityStatus = 'available' | 'partial' | 'unavailable' | 'not_applicable'

export type BlockAvailabilityDto = {
  status: BlockAvailabilityStatus
  /** Motivo a mostrar con partial / unavailable / not_applicable. */
  reason: string | null
}

/**
 * Explicación de un porcentaje (o promedio). En listas `value` es null y numerator/denominator
 * son referencias de campo ("items[].total") o un valor común ("48000.00").
 */
export type BlockDenominatorDto = {
  value: number | null
  numerator: string | number | null
  denominator: string | number | null
  /** PEN/USD, ventas, proformas, mensajes, conversaciones, clientes, visitantes, opiniones. */
  unit: string
  formula: string
}

export type BlockMetaDto = {
  depends_on: BlockDependsOn
  /** null en bloques `current`. */
  period: { date_from: DateDto; date_to: DateDto } | null
  comparison: DashboardComparisonDto | null
  as_of: DateDto
  /** null en Atención al cliente (fuente sin moneda). */
  currency: string | null
  denominators: Record<string, BlockDenominatorDto>
  availability: BlockAvailabilityDto
  /** V5 §3: solo en bloques con serie mensual o diaria. Primer registro del grupo (null = sin registros). */
  data_starts_at?: DateDto | null
}

/** Todo bloque trae `meta`. */
export type WithMeta = { meta: BlockMetaDto }

/**
 * Un bloque = sus datos + `meta`.
 * OJO: con availability unavailable / not_applicable el backend manda SOLO `meta` (los demás
 * campos no vienen). Por eso los widgets nunca leen un bloque directo: usan useBlockView()
 * (shared/lib/use-block-view.ts), que solo entrega el bloque en estado 'ready' (available o partial).
 */
export type PageBlock<T> = T & WithMeta

// ── Cabecera común (§4) ───────────────────────────────────────────────────

export type DashboardPageInfoDto = {
  key: string
  group: string
  title: string
  route: string
  permission: string
  /** Bloques que el rol puede ver en ESTA página (los demás no vienen ni se montan). */
  authorized_blocks: string[]
}

export type DashboardPageBaseDto = {
  contract_version: number
  page: DashboardPageInfoDto
  period: DashboardCalendarPeriodDto
  annual_period: DashboardAnnualPeriodDto
}
