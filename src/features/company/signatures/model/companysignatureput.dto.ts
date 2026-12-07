import type { CompanySignatureApiItem } from './companysignatureget.dto'

export type CompanySignaturePutRequestDto = {
  signer_name: string
  position?: string
  phone?: string
  signature_image?: string
  status: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  companysignature_updated_at?: string
}

export type CompanySignaturePutResponseDto = {
  success: boolean
  status: number
  message: string
  data: CompanySignatureApiItem
  errors?: Record<string, string[]>
}
