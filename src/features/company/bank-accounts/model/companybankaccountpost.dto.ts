import type { CompanyBankAccountApiItem } from './companybankaccountget.dto'

export type CompanyBankAccountPostRequestDto = {
  bank: string
  account_number: string
  account_type?: string
  currency?: string
  logo?: string
  order?: number
  status?: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  companybankaccount_created_at?: string
}

export type CompanyBankAccountPostResponseDto = {
  success: boolean
  status: number
  message: string
  data: CompanyBankAccountApiItem
  errors?: Record<string, string[]>
}
