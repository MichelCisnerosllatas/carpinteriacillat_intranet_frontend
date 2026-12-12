import type { MediaSettingApiItem, MediaVideoType } from './mediasettingget.dto'

/** PUT /v1/intranet/media-setting (permiso `media_settings.update`). */
export type MediaSettingPutRequestDto = {
  /** 1..server.effective_max_mb */
  video_max_mb: number
  /** Subconjunto de mp4, webm, mov (mínimo 1). */
  video_allowed_types: MediaVideoType[]
  /** 1..server.effective_max_mb */
  image_max_mb: number
}

export type MediaSettingPutResponseDto = {
  success: boolean
  status: number
  message: string
  data: MediaSettingApiItem
  errors?: Record<string, string[]>
}
