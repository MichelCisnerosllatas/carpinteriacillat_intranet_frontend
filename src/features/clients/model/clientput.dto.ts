export type ClientPutRequestDto = {
  id_typedoc?: number | null
  business_name: string
  document_number?: string
  address?: string
  contact_person?: string
  phone?: string
  email?: string
  status: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  client_updated_at?: string
}

export type ClientPutResponseDto = {
  success: boolean
  status: number
  message: string
  data: { id: number }
  errors?: Record<string, string[]>
}
