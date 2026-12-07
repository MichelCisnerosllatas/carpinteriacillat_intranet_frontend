import type { ProformaTypeApiItem } from './proformatypeget.dto'

export type ProformaTypePostRequestDto = {
  name: string
  code?: string
  description?: string | null
  status?: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  proformatype_created_at?: string
}

export type ProformaTypePostResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProformaTypeApiItem
  errors?: Record<string, string[]>
}
