// src/features/proformas/notes/model/proformanote-api-item.dto.ts
export type ProformaNoteApiItem = {
  id: number
  proforma_id: number
  text: string
  order: number | null
  created_at: string
  updated_at: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  proformanote_created_at: string | null
  proformanote_created_at_formatted: string | null
  proformanote_updated_at: string | null
  proformanote_updated_at_formatted: string | null
}
