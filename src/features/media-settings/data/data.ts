import type { MediaVideoType } from '../model/mediasettingget.dto'

/** Tipos de video que se pueden permitir (contrato: subconjunto de mp4, webm, mov). */
export const MEDIA_VIDEO_TYPE_OPTIONS: Array<{ value: MediaVideoType; label: string; mime: string; hint: string }> = [
  { value: 'mp4',  label: 'MP4',  mime: 'video/mp4',       hint: 'El más compatible: se ve en todos los navegadores.' },
  { value: 'webm', label: 'WebM', mime: 'video/webm',      hint: 'Liviano; no se ve en algunos iPhone antiguos.' },
  { value: 'mov',  label: 'MOV',  mime: 'video/quicktime', hint: 'Formato de iPhone/Mac; algunos navegadores no lo reproducen.' },
]

/** Valores por defecto (los mismos de la migración) mientras carga o si falla la petición. */
export const MEDIA_SETTING_DEFAULTS = {
  videoMaxMb: 200,
  videoAllowedTypes: ['mp4', 'webm'] as MediaVideoType[],
  imageMaxMb: 5,
}

export const getVideoMime = (type: MediaVideoType): string =>
  MEDIA_VIDEO_TYPE_OPTIONS.find((o) => o.value === type)?.mime ?? `video/${type}`
