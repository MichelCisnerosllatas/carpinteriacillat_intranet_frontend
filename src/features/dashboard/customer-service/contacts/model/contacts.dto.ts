import type { DashboardMonthPointBaseDto, DateDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type { ContactByStatusDto, CurrentCounterDto, CustomerServicePageHeaderDto } from '../../customer-service-common.dto'

// GET /v1/intranet/dashboard/customer-service/contacts — "Mensajes de contacto" (contrato V4 §5.11).

export type ContactsKpisDto = {
  received_count: number
  attended_count: number
  pending_count: number
  discarded_count: number
  /** atendidos / recibidos × 100; null sin mensajes. */
  attended_rate_pct: PercentDto
  pending_current: CurrentCounterDto
}

export type ContactAttendedMonthDto = DashboardMonthPointBaseDto & {
  received_count: number | null
  attended_count: number | null
  pending_count: number | null
  discarded_count: number | null
  attended_rate_pct: PercentDto
}

export type ContactAttendedMonthlyDto = {
  year: number
  months: ContactAttendedMonthDto[]
}

export type ContactProjectTypeItemDto = {
  key: string
  label: string
  count: number
  pct: PercentDto
}

export type ContactByProjectTypeDto = {
  base: string
  total_count: number
  items: ContactProjectTypeItemDto[]
}

export type LatestPendingItemDto = {
  id: number
  name: string
  project_type: string | null
  project_type_label: string
  received_at: string
  days_waiting: number
}

export type LatestPendingDto = {
  as_of: DateDto
  items: LatestPendingItemDto[]
}

export type CustomerServiceContactsPageDto = CustomerServicePageHeaderDto & {
  contacts_kpis?: PageBlock<ContactsKpisDto>
  contact_attended_monthly?: PageBlock<ContactAttendedMonthlyDto>
  contact_by_project_type?: PageBlock<ContactByProjectTypeDto>
  contact_by_status?: PageBlock<ContactByStatusDto>
  latest_pending?: PageBlock<LatestPendingDto>
}
