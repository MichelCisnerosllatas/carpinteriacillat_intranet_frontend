export type CompanySettingApiItem = {
  id: number
  business_name: string
  trade_name: string | null
  tax_id: string | null
  tax_address: string | null
  logo: string | null
  status: number
  created_at: string
  updated_at: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  companysetting_created_at: string | null
  companysetting_created_at_formatted: string | null
  companysetting_updated_at: string | null
  companysetting_updated_at_formatted: string | null
}

export type CompanySettingGetResponseDto = {
  success: boolean
  status: number
  message: string
  data: CompanySettingApiItem
}
