import type { Currency } from '@/shared/ui/dashboard'

// Tipos comunes del contrato Dashboard (CONTRATO_DASHBOARD_V3 §1–§3, vigentes en V4 y V5).
//
// Semántica de vacío (§1), se respeta en TODOS los DTO:
//   - key ausente (campo opcional `?`) → el rol no tiene ese widget: no se monta.
//   - `null`                           → no disponible / no aplica / futuro / sin base.
//   - "0.00" / 0                        → cero real.
//   - []                                → autorizado y sin registros.

/**
 * Monto: string con 2 decimales y punto decimal ("48000.00"). NO se convierte a number en el
 * store: se parsea solo al dibujar (shared/lib/dashboard-mappers.ts) y nunca se transforma null en 0.
 */
export type MoneyDto = string

/** Porcentaje: número con 1 decimal (puede pasar de 100) o null = sin base de comparación. */
export type PercentDto = number | null

/** Fecha de negocio "YYYY-MM-DD" (calendario Lima). */
export type DateDto = string

// Respuesta estándar ApiResponse del backend.
export type DashboardApiResponse<T> = {
  success: boolean
  status: number
  message: string
  data: T
}

// ── Request de calendario (§2) ──────────────────────────────────────────────

/**
 * Filtros de calendario de las páginas del dashboard. `day` solo con `month`, `month` solo con `year`.
 * `user_id` solo tiene efecto con sales.view_all (Comercial) o proformas.view_all (Proformas).
 * `branch_ids` se envía como arreglo (axios lo serializa como branch_ids[]=1&branch_ids[]=2).
 */
export type DashboardCalendarRequestDto = {
  year: number
  month?: number
  day?: number
  currency?: Currency
  user_id?: number
  branch_ids?: number[]
}

// ── Metadatos comunes (§3) ──────────────────────────────────────────────────

export type DashboardPeriodMode = 'year' | 'month' | 'day'

/** Alcance EFECTIVAMENTE aplicado por el backend: la UI muestra estos valores, no los pedidos. */
export type DashboardCalendarPeriodDto = {
  mode: DashboardPeriodMode
  year: number
  month: number | null
  day: number | null
  /** Rango de KPI y rankings. */
  date_from: DateDto
  date_to: DateDto
  /** Fecha de corte (= date_to). */
  as_of: DateDto
  /** Hoy en Lima. */
  today: DateDto
  /** true si el periodo sigue en curso. */
  is_partial: boolean
  /** null en Atención al cliente (fuente global, sin moneda). */
  currency: Currency | null
  user_id: number | null
  seller_name: string | null
  /** null = todas; [] = ninguna (intersección vacía → sin datos). */
  branch_ids: number[] | null
  branch_names: string | null
  /** Solo en Atención al cliente: explica que la fuente es global. */
  scope_note?: string
}

export type DashboardAnnualPeriodDto = {
  year: number
  date_from: DateDto
  date_to: DateDto
}

export type DashboardComparisonType =
  | 'previous_year_to_date'
  | 'previous_year'
  | 'previous_month_to_date'
  | 'previous_month'
  | 'previous_day'
  | 'same_period_last_year'

/** Periodo con el que se compara (siempre mostrar las fechas reales). */
export type DashboardComparisonDto = {
  type: DashboardComparisonType
  label: string
  date_from: DateDto
  date_to: DateDto
}

/** Base de los puntos mensuales (12 por año, enero–diciembre). */
export type DashboardMonthPointBaseDto = {
  /** "YYYY-MM" */
  month: string
  month_number: number
  label: string
  /** Mes aún no transcurrido: sus valores llegan en null. */
  is_future: boolean
  is_selected: boolean
  /**
   * V5 §3: true = el mes es ANTERIOR al primer registro del grupo (sus valores llegan en null).
   * Los gráficos NO dibujan estos puntos: el eje empieza en el primer mes con datos.
   */
  before_start?: boolean
}
