import type { ProformaTypeApiItem } from './proformatypeget.dto'

export type ProformaTypePutRequestDto = {
  name: string
  code?: string
  description?: string | null
  status: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  proformatype_updated_at?: string
}

export type ProformaTypePutResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProformaTypeApiItem
  errors?: Record<string, string[]>
}
