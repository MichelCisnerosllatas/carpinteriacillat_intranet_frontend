/** ¿Están actualizados los datos en fact_cillat? null = nunca se enviaron. */
export type BillingSyncStatus = 'sincronizado' | 'pendiente' | 'error'

export type CompanySettingApiItem = {
  id: number
  business_name: string
  trade_name: string | null
  tax_id: string | null
  tax_address: string | null
  logo: string | null
  status: number
  // Datos que salen en los comprobantes.
  ubigeo: string | null
  department: string | null
  province: string | null
  district: string | null
  urbanization: string | null
  billing_phone: string | null
  billing_email: string | null
  website: string | null
  document_lookup_url: string | null
  billing_sync: {
    status: BillingSyncStatus | null
    message: string | null
    synced_at: string | null
    synced_at_formatted: string | null
  }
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
