export type SaleSettingApiItem = {
  id: number
  igv_rate: string
  igv_enabled_default: number
  billing_auto_send: number
  igv_exempt_type: 'exonerado' | 'inafecto'
  billing_allow_pending_balance: number
  billing_auto_check_void: number
  status: number
  created_at: string | null
  updated_at: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  salesetting_created_at: string | null
  salesetting_created_at_formatted: string | null
  salesetting_updated_at: string | null
  salesetting_updated_at_formatted: string | null
}

export type SaleSettingGetResponseDto = {
  success: boolean
  status: number
  message: string
  data: SaleSettingApiItem
}
