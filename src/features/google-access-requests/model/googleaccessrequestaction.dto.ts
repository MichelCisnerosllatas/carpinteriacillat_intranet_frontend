import type { GoogleAccessRequestApiItem } from './googleaccessrequestget.dto'

export type ApproveGoogleAccessRequestDto = {
  id_rol: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  googleaccessrequest_updated_at?: string
}

export type GoogleAccessRequestActionResponseDto = {
  success: boolean
  status: number
  message: string
  data: GoogleAccessRequestApiItem | null
  errors?: Record<string, string[]>
}
