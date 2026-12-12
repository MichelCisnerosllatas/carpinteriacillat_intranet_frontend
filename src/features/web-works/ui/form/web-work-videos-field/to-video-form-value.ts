import { buildImageUrl } from '@/shared/lib/images'
import { getVideoDisplayName } from '@/features/videos/lib/video-ref'
import type { VideoApiItem } from '@/features/videos/model/videoget.dto'
import type { WebWorkVideoApiItem } from '../../../model/webworkget.dto'
import type { WebWorkVideoFormValue } from '../web-work-form.schema'

/** Video del banco (recién creado o elegido) → fila nueva del campo «Videos». */
export const bankVideoToFormValue = (item: VideoApiItem): WebWorkVideoFormValue => ({
  id_web_work_video: null,
  id_video: item.id_video,
  name: getVideoDisplayName(item),
  source: item.video_source,
  external_id: item.video_external_id,
  url: item.video_url,
  patch: item.video_patch,
  poster_url: buildImageUrl(item.poster?.url),
  video_active: item.video_state === 1,
  webworkvideo_caption: '',
  visible: true,
})

/** Video ya guardado en el trabajo (API) → fila del campo «Videos» (al editar). */
export const webWorkVideoToFormValue = (v: WebWorkVideoApiItem): WebWorkVideoFormValue => ({
  id_web_work_video: v.id_web_work_video,
  id_video: v.id_video,
  name: v.video ? getVideoDisplayName(v.video) : `Video #${v.id_video}`,
  source: v.video?.video_source ?? 'url',
  external_id: v.video?.video_external_id ?? null,
  url: v.video?.video_url ?? null,
  patch: v.video?.video_patch ?? null,
  poster_url: v.video?.poster_url ?? null,
  video_active: v.video ? v.video.video_state === 1 : false,
  webworkvideo_caption: v.webworkvideo_caption ?? '',
  visible: v.webworkvideo_state === 1,
})
