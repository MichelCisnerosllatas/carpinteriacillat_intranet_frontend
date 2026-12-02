import type { DashboardMonthPointBaseDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type { ContactByStatusDto, CurrentCounterDto, CustomerServicePageHeaderDto } from '../../customer-service-common.dto'

// GET /v1/intranet/dashboard/customer-service/summary — "Resumen de atención" (contrato V4 §5.10).

export type CustomerServiceRatingDto = {
  /** null = "Sin valoraciones" (nunca mostrar 0 estrellas). */
  average: number | null
  count: number
  scale: number
  criteria: string
}

export type CustomerServiceKpisDto = {
  contacts_received: number
  contacts_attended: number
  contacts_discarded: number
  /** atendidos / recibidos × 100 (descartados incluidos en la base); null sin contactos. */
  attended_rate_pct: PercentDto
  attended_rate_note: string
  /** Contador ACTUAL (todas las fechas): no depende del periodo. */
  contacts_pending_current: CurrentCounterDto
  /** Contador ACTUAL (todas las fechas). Conversaciones ≠ mensajes: no se suman. */
  chatbot_open_current: CurrentCounterDto
  rating: CustomerServiceRatingDto
}

export type ContactMonthDto = DashboardMonthPointBaseDto & {
  /** null en meses futuros. */
  count: number | null
}

export type ContactMonthlyDto = {
  year: number
  months: ContactMonthDto[]
}

export type CustomerServiceSummaryPageDto = CustomerServicePageHeaderDto & {
  kpis?: PageBlock<CustomerServiceKpisDto>
  contact_monthly?: PageBlock<ContactMonthlyDto>
  contact_by_status?: PageBlock<ContactByStatusDto>
}
