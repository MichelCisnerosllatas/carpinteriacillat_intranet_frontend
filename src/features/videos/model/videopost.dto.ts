import type { VideoApiItem } from './videoget.dto'

/**
 * POST /video (multipart/form-data). Exactamente UNO de `video_url` o `video_file`:
 * - `video_url`: el backend detecta `video_source` y `video_external_id` (no confía en el front).
 * - `video_file`: `video_source = file`; se valida contra `media_settings`.
 */
export type VideoPostRequestDto = {
  video_url?: string
  video_file?: File
  /** Opcional: por defecto el nombre del archivo o «Video de YouTube {id}». */
  video_name?: string
  video_title?: string | null
  video_description?: string | null
  /** Póster (imagen del banco). */
  id_image?: number | null
  /** Por defecto 1. */
  video_state?: number
  /** Subcarpeta opcional dentro de `videos/` (solo file). */
  folder?: string
}

export type VideoPostResponseDto = {
  success: boolean
  status: number
  message: string
  data: VideoApiItem
  errors?: Record<string, string[]>
}

/** Opciones de la subida (solo tienen efecto con `video_file`). */
export type VideoUploadOptions = {
  /** 0..100 */
  onProgress?: (percent: number) => void
  signal?: AbortSignal
}
