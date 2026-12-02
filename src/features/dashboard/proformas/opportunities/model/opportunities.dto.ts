import type { DateDto, MoneyDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type { ProformasPageHeaderDto } from '../../proformas-common.dto'

// GET /v1/intranet/dashboard/proformas/opportunities — "Oportunidades comerciales" (contrato V4 §5.8).
// Todo es FOTO ACTUAL (proformas abiertas hoy, todas las fechas de emisión).

export type ProformasCountTotalDto = { count: number; total: MoneyDto }

export type OpportunitiesKpisDto = {
  as_of: DateDto
  days: number
  until: DateDto
  pending_valid: ProformasCountTotalDto
  accepted_without_sale: ProformasCountTotalDto
  open_total: MoneyDto
  expiring_soon: ProformasCountTotalDto
  expired: ProformasCountTotalDto
  note: string
}

/** PENDIENTE_VIGENTE | POR_VENCER | VENCIDA | ACEPTADA_SIN_VENTA (excluyentes). */
export type OpportunityStateKey = string

export type OpportunityStateItemDto = {
  state: OpportunityStateKey
  label: string
  count: number
  total: MoneyDto
  amount_pct: PercentDto
}

export type OpportunitiesByStateDto = {
  as_of: DateDto
  total: MoneyDto
  items: OpportunityStateItemDto[]
}

export type ProformasExpiringItemDto = {
  id: number
  code: string
  client_name: string
  total: MoneyDto
  issue_date: DateDto
  due_date: DateDto
  days_remaining: number
}

export type ProformasExpiringSoonDto = {
  as_of: DateDto
  days: number
  until: DateDto
  items: ProformasExpiringItemDto[]
}

export type ProformasExpiredItemDto = {
  id: number
  code: string
  client_name: string
  total: MoneyDto
  issue_date: DateDto
  due_date: DateDto
  days_overdue: number
}

export type ProformasExpiredDto = {
  as_of: DateDto
  items: ProformasExpiredItemDto[]
}

export type ProformasOpportunitiesPageDto = ProformasPageHeaderDto & {
  opportunities_kpis?: PageBlock<OpportunitiesKpisDto>
  opportunities_by_state?: PageBlock<OpportunitiesByStateDto>
  expiring_soon?: PageBlock<ProformasExpiringSoonDto>
  expired?: PageBlock<ProformasExpiredDto>
}
