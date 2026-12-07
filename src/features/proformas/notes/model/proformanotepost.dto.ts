import type { ProformaNoteApiItem } from './proformanote-api-item.dto'

export type ProformaNotePostRequestDto = {
  proforma_id: number
  text: string
  order?: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  proformanote_created_at?: string
}

export type ProformaNotePostResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProformaNoteApiItem
  errors?: Record<string, string[]>
}
