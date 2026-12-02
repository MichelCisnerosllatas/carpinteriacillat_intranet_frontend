import type { DashboardMonthPointBaseDto, DateDto, MoneyDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type { CommercialPageHeaderDto } from '../../commercial-common.dto'

// GET /v1/intranet/dashboard/commercial/customers — "Clientes" (contrato V4 §5.4).

export type CustomersKpisDto = {
  buyers_count: number
  new_count: number
  recurring_count: number
  new_pct: PercentDto
  recurring_pct: PercentDto
  /** Ventas sin cliente registrado ("Cliente varios"): no cuentan como compradores. */
  walk_in_sales_count: number
  history_from: DateDto | null
  definitions: { buyers: string; new: string; recurring: string }
}

export type CustomersMonthDto = DashboardMonthPointBaseDto & {
  buyers_count: number | null
  new_count: number | null
  recurring_count: number | null
}

export type CustomersMonthlyDto = {
  year: number
  note: string
  months: CustomersMonthDto[]
}

export type CommercialTopClientDto = {
  /** null = "Cliente varios". */
  client_id: number | null
  client_name: string
  sales_count: number
  total: MoneyDto
  share_pct: PercentDto
}

export type CommercialTopClientsDto = {
  basis: string
  sales_total: MoneyDto
  limit?: number
  items: CommercialTopClientDto[]
}

export type CommercialCustomersPageDto = CommercialPageHeaderDto & {
  customers_kpis?: PageBlock<CustomersKpisDto>
  customers_monthly?: PageBlock<CustomersMonthlyDto>
  top_clients?: PageBlock<CommercialTopClientsDto>
}
