import type { ProformaNoteApiItem } from './proformanote-api-item.dto'

export type ProformaNotePutRequestDto = {
  proforma_id?: number
  text?: string
  order?: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  proformanote_updated_at?: string
}

export type ProformaNotePutResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProformaNoteApiItem
  errors?: Record<string, string[]>
}
