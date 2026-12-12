// Cómo se reproduce cada fuente (contrato de videos §3). Mismas reglas en la landing.

import { buildVideoUrl } from '@/shared/lib/images'
import type { VideoRef } from '../data/schema'

export type VideoPlayerConfig =
  | { kind: 'iframe'; src: string }
  | { kind: 'video'; src: string }

/** Qué montar al darle play. null = faltan datos (no se puede reproducir). */
export function resolveVideoPlayer(video: VideoRef): VideoPlayerConfig | null {
  switch (video.source) {
    case 'youtube':
      return video.externalId
        ? { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${video.externalId}?rel=0&modestbranding=1&autoplay=1` }
        : null
    case 'vimeo':
      return video.externalId ? { kind: 'iframe', src: `https://player.vimeo.com/video/${video.externalId}?autoplay=1` } : null
    case 'drive':
      return video.externalId ? { kind: 'iframe', src: `https://drive.google.com/file/d/${video.externalId}/preview` } : null
    case 'url':
      return video.url ? { kind: 'video', src: video.url } : null
    case 'file': {
      const src = buildVideoUrl(video.patch)
      return src ? { kind: 'video', src } : null
    }
    default:
      return null
  }
}

/**
 * Miniatura: el póster propio siempre tiene prioridad; si no hay, YouTube tiene la suya.
 * Vimeo/Drive → null (placeholder). url/file → null (el componente puede mostrar el primer frame).
 */
export function resolveVideoThumbnail(video: VideoRef): string | null {
  if (video.posterUrl) return video.posterUrl
  if (video.source === 'youtube' && video.externalId) return `https://i.ytimg.com/vi/${video.externalId}/hqdefault.jpg`
  return null
}

/** URL para "abrir en otra pestaña" (el link original o el archivo). */
export function resolveVideoOpenUrl(video: VideoRef): string | null {
  if (video.source === 'file') return buildVideoUrl(video.patch)
  return video.url
}
