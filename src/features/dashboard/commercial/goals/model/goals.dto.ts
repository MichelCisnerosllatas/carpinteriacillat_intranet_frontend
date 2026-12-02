import type { DashboardMonthPointBaseDto, DateDto, MoneyDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type { CommercialGoalDto, CommercialPageHeaderDto } from '../../commercial-common.dto'

// GET /v1/intranet/dashboard/commercial/goals — "Metas de ventas" (contrato V4 §5.2).

/** Metas por mes del año (gráfico principal de Metas). */
export type GoalsMonthDto = DashboardMonthPointBaseDto & {
  /** null = mes futuro. */
  sales_total: MoneyDto | null
  /** null = sin meta ese mes. */
  goal: MoneyDto | null
  progress_pct: PercentDto
  remaining: MoneyDto | null
  excess: MoneyDto | null
}

export type GoalsMonthlyDto = {
  year: number
  scope: string
  comparable: boolean
  not_comparable_reason: string | null
  months: GoalsMonthDto[]
}

export type GoalsAnnualDto = {
  year: number
  scope: string
  is_current_year: boolean
  months_with_goal: number
  configured_goals_total: MoneyDto
  is_complete: boolean
  /** Solo si los 12 meses tienen meta; si no, null. */
  annual_goal: MoneyDto | null
  sales_total: MoneyDto
  progress_pct: PercentDto
  remaining: MoneyDto | null
  excess: MoneyDto | null
  comparable: boolean
}

// ── Metas por vendedor (bloque by_seller: solo con sales.view_all o superadmin, V5 §1) ──

export type CommercialGoalMonthDto = {
  year: number
  month: number
  label: string
  date_from: DateDto
  date_to: DateDto
}

export type CommercialSellerDto = {
  /** null = "Sin vendedor". */
  user_id: number | null
  seller_name: string
  /** Ventas del periodo elegido. */
  sales_total: MoneyDto
  sales_count: number
  /** Ventas del MES de la meta hasta el corte (con esto se calcula el avance). */
  goal_month_sales_total: MoneyDto
  goal: MoneyDto | null
  progress_pct: PercentDto
  remaining: MoneyDto | null
  excess: MoneyDto | null
}

export type CommercialBySellerDto = {
  goal_month: CommercialGoalMonthDto
  goal_comparable: boolean
  items: CommercialSellerDto[]
}

// ── Respuesta de la página ─────────────────────────────────────────────────

export type CommercialGoalsPageDto = CommercialPageHeaderDto & {
  /** Permiso sale_goals.update: "ver metas no concede editarlas". */
  actions?: { configure_goals: boolean }
  goal?: PageBlock<CommercialGoalDto>
  goals_monthly?: PageBlock<GoalsMonthlyDto>
  goals_annual?: PageBlock<GoalsAnnualDto>
  by_seller?: PageBlock<CommercialBySellerDto>
}
