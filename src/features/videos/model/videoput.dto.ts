import type { VideoApiItem } from './videoget.dto'

/**
 * PUT|PATCH /video/{id} (JSON). `video_url` solo si el video NO es `file` (se vuelve a detectar la
 * fuente). El archivo de un video `file` no se reemplaza: se crea otro video.
 */
export type VideoPutRequestDto = {
  video_name: string
  video_title: string | null
  video_description: string | null
  id_image: number | null
  video_state: number
  video_url?: string
}

export type VideoPutResponseDto = {
  success: boolean
  status: number
  message: string
  data: VideoApiItem
  errors?: Record<string, string[]>
}
