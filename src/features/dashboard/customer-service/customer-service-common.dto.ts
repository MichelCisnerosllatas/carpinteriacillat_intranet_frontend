import type { DateDto, PercentDto } from '../shared/model/dashboard-common.dto'
import type { DashboardPageBaseDto } from '../shared/model/dashboard-page.dto'

// Tipos que comparten VARIAS páginas de Atención al cliente. Fuente GLOBAL: contactos web,
// testimonios y chatbot no tienen sucursal, vendedor ni moneda.

/** Cabecera común (§4): sin moneda, vendedor ni sucursal. */
export type CustomerServicePageHeaderDto = DashboardPageBaseDto & {
  definitions?: { contacts: string; attention: string; conversations: string; rating: string }
}

/** Contador ACTUAL (todas las fechas): no depende del periodo. */
export type CurrentCounterDto = {
  count: number
  as_of: DateDto
  label: string
}

export type ContactStatusItemDto = {
  status: string
  label: string
  count: number
  pct: PercentDto
}

/** Estados de los mensajes (lo usan Resumen de atención y Mensajes de contacto). */
export type ContactByStatusDto = {
  base: string
  total_count: number
  items: ContactStatusItemDto[]
}
