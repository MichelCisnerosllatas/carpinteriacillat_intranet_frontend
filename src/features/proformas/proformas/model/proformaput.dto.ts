import type { ProformaApiItem } from './proforma-api-item.dto'
import type { ProformaPostRequestDto } from './proformapost.dto'

export type ProformaPutRequestDto = Omit<ProformaPostRequestDto, 'proforma_created_at'> & {
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  proforma_updated_at?: string
}

export type ProformaPutResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProformaApiItem
  errors?: Record<string, string[]>
}
