// src/features/clients/model/client-api-item.dto.ts
export type ClientApiItem = {
  id: number
  id_typedoc: number | null
  business_name: string
  document_number: string | null
  address: string | null
  contact_person: string | null
  phone: string | null
  email: string | null
  status: number
  created_at: string
  updated_at: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  client_created_at: string | null
  client_created_at_formatted: string | null
  client_updated_at: string | null
  client_updated_at_formatted: string | null
}

export type ClientJoinApiItem = ClientApiItem & {
  type_doc: {
    id_typedoc: number
    /** Código de SUNAT (6 = RUC, 1 = DNI...) o null. No es el id. */
    typedoc_sunat_code: string | null
    typedoc_name: string
    typedoc_description: string | null
  } | null
}
