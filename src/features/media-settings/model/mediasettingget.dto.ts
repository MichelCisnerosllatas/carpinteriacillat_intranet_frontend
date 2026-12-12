/**
 * GET /v1/intranet/media-setting (contrato de videos §4). Lo puede pedir cualquier usuario
 * autenticado del intranet: el formulario de video necesita los límites.
 */

/** Tipos de video que la app sabe aceptar (el admin elige un subconjunto). */
export type MediaVideoType = 'mp4' | 'webm' | 'mov'

/** Límites del SERVIDOR (php.ini / nginx). Solo lectura: no se cambian desde el intranet. */
export type MediaServerLimitsApi = {
  /** `upload_max_filesize` en MB. null = sin límite. */
  upload_max_mb: number | null
  /** `post_max_size` en MB. null = sin límite. */
  post_max_mb: number | null
  /** El menor de los dos (lo que de verdad aguanta una petición). null = sin límite. */
  effective_max_mb: number | null
}

export type MediaSettingApiItem = {
  video_max_mb: number
  video_allowed_types: MediaVideoType[]
  image_max_mb: number
  server: MediaServerLimitsApi
  updated_at: string | null
}

export type MediaSettingGetResponseDto = {
  success: boolean
  status: number
  message: string
  data: MediaSettingApiItem
}
