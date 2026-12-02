import type { DashboardMonthPointBaseDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type { CurrentCounterDto, CustomerServicePageHeaderDto } from '../../customer-service-common.dto'

// GET /v1/intranet/dashboard/customer-service/chatbot — "Conversaciones del chatbot" (contrato V4 §5.12).

export type ChatbotKpisDto = {
  started_count: number
  open_current: CurrentCounterDto
  visitors_new: number
  visitors_with_contact: number
  visitors_with_contact_pct: PercentDto
  /** Solo con el widget chatbot_by_status (estado ACTUAL de la cohorte). */
  open_count?: number
  attended_count?: number
  closed_count?: number
}

export type ChatbotMonthDto = DashboardMonthPointBaseDto & {
  started_count: number | null
}

export type ChatbotMonthlyDto = {
  year: number
  months: ChatbotMonthDto[]
}

export type ChatbotStatusItemDto = {
  status: string
  label: string
  count: number
  pct: PercentDto
}

export type ChatbotByStatusDto = {
  base: string
  total_count: number
  items: ChatbotStatusItemDto[]
}

export type ChatbotOptionItemDto = {
  option_key: string
  title: string
  /** Selecciones (no clientes únicos). */
  count: number
  pct: PercentDto
}

export type ChatbotTopOptionsDto = {
  base: string
  total_count: number
  limit: number
  items: ChatbotOptionItemDto[]
}

export type ChatbotLatestItemDto = {
  id: number
  status: string
  status_label: string
  option_title: string | null
  messages_count: number
  started_at: string
  last_message_at: string | null
}

export type ChatbotLatestDto = {
  limit: number
  items: ChatbotLatestItemDto[]
}

export type CustomerServiceChatbotPageDto = CustomerServicePageHeaderDto & {
  chatbot_kpis?: PageBlock<ChatbotKpisDto>
  chatbot_monthly?: PageBlock<ChatbotMonthlyDto>
  chatbot_by_status?: PageBlock<ChatbotByStatusDto>
  chatbot_top_options?: PageBlock<ChatbotTopOptionsDto>
  chatbot_latest?: PageBlock<ChatbotLatestDto>
}
