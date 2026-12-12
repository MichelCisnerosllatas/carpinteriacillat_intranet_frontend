import { buildImageUrl } from '@/shared/lib/images'
import type { VideoApiItem } from '../model/videoget.dto'
import type { VideoRef } from '../data/schema'

/** VideoResource (API) → lo mínimo para reproducirlo / mostrar su miniatura. */
export const toVideoRef = (item: VideoApiItem): VideoRef => ({
  source: item.video_source,
  externalId: item.video_external_id,
  url: item.video_url,
  patch: item.video_patch,
  posterUrl: buildImageUrl(item.poster?.url),
})

/** Nombre para mostrar: título público si lo tiene; si no, el nombre interno. */
export const getVideoDisplayName = (item: { video_name: string; video_title: string | null }): string =>
  item.video_title?.trim() || item.video_name

/** 125 → "2:05"; 3725 → "1:02:05". */
export function formatDuration(seconds: number | null | undefined): string | null {
  if (seconds == null || !Number.isFinite(seconds) || seconds <= 0) return null
  const s = Math.round(seconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}
