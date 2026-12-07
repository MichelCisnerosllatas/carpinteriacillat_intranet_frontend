/**
 * `testimony_web_setting` — SINGLETON: una única fila GLOBAL (no una por sección ni por
 * testimonio). Controla qué columnas de la tarjeta de testimonio se muestran en el sitio web
 * público, y cuántos testimonios como máximo. Tabla propia, separada de `section_web_setting`
 * (ver `TestimonyWebSettingController` en el backend). Nunca se crea una segunda fila ni se
 * elimina la única — solo se actualiza.
 */
export type TestimonyWebSettingApiItem = {
  /** Máximo de testimonios a mostrar en el SITIO WEB (no afecta al listado del intranet, que siempre muestra todos). `null` = todos. */
  testimony_limit: number | null
  show_photo: boolean
  show_rating: boolean
  show_city: boolean
  show_email: boolean
  show_delivered: boolean
  show_verified: boolean
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  testimonywebsetting_created_at?: string | null
  testimonywebsetting_created_at_formatted?: string | null
  testimonywebsetting_updated_at?: string | null
  testimonywebsetting_updated_at_formatted?: string | null
}

export type TestimonyWebSettingGetResponseDto = {
  success: boolean
  status: number
  message: string
  data: TestimonyWebSettingApiItem
}

export type TestimonyWebSettingUpdateRequestDto = {
  testimony_limit?: number | null
  show_photo?: boolean
  show_rating?: boolean
  show_city?: boolean
  show_email?: boolean
  show_delivered?: boolean
  show_verified?: boolean
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  testimonywebsetting_updated_at?: string
}

export type TestimonyWebSettingUpdateResponseDto = {
  success: boolean
  status: number
  message: string
  data: TestimonyWebSettingApiItem
  errors?: Record<string, string[]>
}
