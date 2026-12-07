import type { ContactMessageApiItem } from './contactmessageget.dto'

export type ContactMessageStatusRequestDto = {
  status: 'nuevo' | 'atendido' | 'descartado'
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  contactmessage_updated_at?: string
}

export type ContactMessageStatusResponseDto = {
  success: boolean
  status: number
  message: string
  data: ContactMessageApiItem
  errors?: Record<string, string[]>
}
