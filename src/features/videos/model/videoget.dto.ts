import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'

/** De dónde sale el video (contrato de videos §2/§3). */
export type VideoSource = 'youtube' | 'vimeo' | 'drive' | 'url' | 'file'

/** Póster propio (imagen del banco). `url` es ruta RELATIVA → base de IMÁGENES. */
export type VideoPosterApi = {
  id_image: number
  url: string | null
  name: string | null
}

/** `VideoResource` tal cual lo manda la API. */
export type VideoApiItem = {
  id_video: number
  video_name: string
  video_title: string | null
  video_description: string | null
  video_source: VideoSource
  /** Id del proveedor (youtube/vimeo/drive). */
  video_external_id: string | null
  /** Link tal como se pegó (youtube/vimeo/drive) o el enlace directo (url). null en file. */
  video_url: string | null
  /** Ruta RELATIVA en el disco de medios (solo file) → `buildVideoUrl`. */
  video_patch: string | null
  /** Mime (solo file). */
  video_type: string | null
  /** Bytes (solo file). */
  video_size: number | null
  /** Segundos (opcional). */
  video_duration: number | null
  id_image: number | null
  poster: VideoPosterApi | null
  /** 1 = activo, 0 = inactivo. */
  video_state: number
  /** En cuántos trabajos se usa (si es > 0 no se puede eliminar: 409). */
  usage_count: number
  video_created_at: string | null
  video_created_at_formatted?: string | null
  video_updated_at: string | null
  video_updated_at_formatted?: string | null
  created_at?: string | null
  updated_at?: string | null
}

export type VideoListRequestDto = {
  search?: string
  source?: VideoSource
  /** 1 = activos, 0 = inactivos. */
  state?: number
  /** `YYYY-MM-DD` */
  date_from?: string
  /** `YYYY-MM-DD` */
  date_to?: string
  page?: number
  per_page?: number
}

export type VideoListResponseDto = {
  success: boolean
  status: number
  message: string
  data: VideoApiItem[]
  links: LinksPaginationType
  meta: MetaPaginationType
}

export type VideoGetByIdResponseDto = {
  success: boolean
  status: number
  message: string
  data: VideoApiItem
}
