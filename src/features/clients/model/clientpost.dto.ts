import type { ClientApiItem } from './client-api-item.dto'

export type ClientPostRequestDto = {
  id_typedoc?: number | null
  business_name: string
  document_number?: string
  address?: string
  contact_person?: string
  phone?: string
  email?: string
  status?: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  client_created_at?: string
}

export type ClientPostResponseDto = {
  success: boolean
  status: number
  message: string
  data: ClientApiItem
  errors?: Record<string, string[]>
}
