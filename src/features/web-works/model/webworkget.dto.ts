import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'
import type { VideoSource } from '@/features/videos/model/videoget.dto'

/**
 * Imagen resumida que manda la API (portada, foto antes/después). `url` llega como ruta relativa
 * del storage; `webWorksService` la resuelve con `buildImageUrl` (ver lib/resolve-web-work-urls.ts).
 */
export type WebWorkImageRefApi = {
  id_image: number
  url: string | null
  name: string | null
}

/** Foto de galería del trabajo (`web_work_images`). */
export type WebWorkImageApiItem = {
  id_web_work_image: number
  id_image: number
  url: string | null
  name: string | null
  webworkimage_caption: string | null
  webworkimage_order: number | null
  webworkimage_state: number
  // Columnas propias (hora local, "Y-m-d H:i:s" — ver FECHAS.md). El backend las completa al
  // sincronizar `images` dentro del POST/PUT del trabajo; el intranet no las manda.
  webworkimage_created_at?: string | null
  webworkimage_created_at_formatted?: string | null
  webworkimage_updated_at?: string | null
  webworkimage_updated_at_formatted?: string | null
}

/** Par Antes/Después (`web_work_pairs`). Solo restauraciones. */
export type WebWorkPairApiItem = {
  id_web_work_pair: number
  webworkpair_caption: string | null
  webworkpair_order: number | null
  webworkpair_state: number
  before: WebWorkImageRefApi | null
  after: WebWorkImageRefApi | null
  // Columnas propias (ver nota en WebWorkImageApiItem).
  webworkpair_created_at?: string | null
  webworkpair_created_at_formatted?: string | null
  webworkpair_updated_at?: string | null
  webworkpair_updated_at_formatted?: string | null
}

/** Video resumido dentro de `videos[].video` (contrato de videos §4). */
export type WebWorkVideoRefApi = {
  id_video: number
  video_name: string
  video_title: string | null
  video_source: VideoSource
  video_external_id: string | null
  video_url: string | null
  /** Ruta RELATIVA (solo file) → `buildVideoUrl`. */
  video_patch: string | null
  /** Póster: ruta relativa de imagen; `webWorksService` la resuelve con `buildImageUrl`. */
  poster_url: string | null
  video_state: number
}

/** Video del trabajo (`web_work_videos`). */
export type WebWorkVideoApiItem = {
  id_web_work_video: number
  id_video: number
  webworkvideo_caption: string | null
  webworkvideo_order: number | null
  webworkvideo_state: number
  webworkvideo_created_at?: string | null
  webworkvideo_created_at_formatted?: string | null
  webworkvideo_updated_at?: string | null
  webworkvideo_updated_at_formatted?: string | null
  video: WebWorkVideoRefApi | null
}

/** `WebWorkResource` tal cual lo manda la API (ver contrato). */
export type WebWorkApiItem = {
  id_web_work: number
  id_typework: number
  id_furniture: number | null
  id_category: number | null
  id_typewood: number | null
  /** Portada. Si es null y hay fotos, la web usa la primera foto. */
  id_image: number | null
  webwork_title: string
  webwork_description: string | null
  webwork_style: string | null
  webwork_measures: string | null
  webwork_finish: string | null
  webwork_build_time: string | null
  webwork_location: string | null
  /** `YYYY-MM-DD` */
  webwork_delivered_at: string | null
  webwork_price_approx: number | string | null
  webwork_order: number | null
  /** 1 = visible en la web, 0 = oculto. */
  webwork_state: number
  webwork_created_at: string | null
  webwork_created_at_formatted?: string | null
  webwork_updated_at: string | null
  webwork_updated_at_formatted?: string | null
  created_at?: string | null
  updated_at?: string | null

  type: { id_typework: number; typework_key: string; typework_name: string } | null
  category: { id_category: number; category_name: string } | null
  wood: { id_typewood: number; typewood_name: string } | null
  furniture: { id_furniture: number; furniture_name: string; furniture_title: string | null } | null
  cover: WebWorkImageRefApi | null
  /** Solo en show, en create/update y en el listado con `include=media`. */
  images?: WebWorkImageApiItem[]
  /** Solo en show, en create/update y en el listado con `include=media`. */
  pairs?: WebWorkPairApiItem[]
  /** Mismas condiciones que `images` (contrato de videos §4). */
  videos?: WebWorkVideoApiItem[]

  images_count?: number
  pairs_count?: number
  videos_count?: number
  testimonies_count?: number
  rating_avg?: number | null
}

export type WebWorkListRequestDto = {
  search?: string
  /** 1 = visibles, 0 = ocultos. */
  state?: number
  id_typework?: number
  typework_key?: string
  id_category?: number
  id_furniture?: number
  /** `media` = cada item trae además `images` y `pairs`. */
  include?: 'media'
  per_page?: number
  page?: number
}

export type WebWorkListResponseDto = {
  success: boolean
  status: number
  message: string
  data: WebWorkApiItem[]
  links: LinksPaginationType
  meta: MetaPaginationType
}

export type WebWorkGetByIdResponseDto = {
  success: boolean
  status: number
  message: string
  data: WebWorkApiItem
}

/** GET /web-work/styles → estilos ya usados (para sugerencias). */
export type WebWorkStylesResponseDto = {
  success: boolean
  status: number
  message: string
  data: string[]
}
