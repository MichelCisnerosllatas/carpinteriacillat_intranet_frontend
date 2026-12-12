import type { MediaVideoType } from '@/features/media-settings'
import { getVideoMime } from '@/features/media-settings'

export type VideoFileLimits = {
  /** Límite de la app (media_settings.video_max_mb). */
  maxMb: number
  allowedTypes: MediaVideoType[]
  /** Máximo real del servidor (null = sin límite). */
  serverMaxMb: number | null
}

const extOf = (name: string) => (name.split('.').pop() ?? '').toLowerCase()

/** Tope efectivo: el menor entre la app y el servidor. */
export const getEffectiveVideoMaxMb = (limits: VideoFileLimits): number =>
  limits.serverMaxMb != null ? Math.min(limits.maxMb, limits.serverMaxMb) : limits.maxMb

/** `accept` del <input type="file">: extensiones + mimes permitidos. */
export const getVideoAccept = (types: MediaVideoType[]): string =>
  types.flatMap((t) => [`.${t}`, getVideoMime(t)]).join(',')

/** Valida tipo y tamaño ANTES de enviar. Devuelve el mensaje de error o null si está bien. */
export function validateVideoFile(file: File, limits: VideoFileLimits): string | null {
  const ext = extOf(file.name)
  const allowedMimes = limits.allowedTypes.map(getVideoMime)
  const typeOk = (limits.allowedTypes as string[]).includes(ext) || (file.type !== '' && allowedMimes.includes(file.type))
  if (!typeOk) {
    return `Tipo de archivo no permitido. Solo se aceptan: ${limits.allowedTypes.map((t) => t.toUpperCase()).join(', ')}.`
  }

  const maxMb = getEffectiveVideoMaxMb(limits)
  if (file.size > maxMb * 1024 * 1024) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1)
    const byServer = limits.serverMaxMb != null && limits.serverMaxMb < limits.maxMb
    return byServer
      ? `El video pesa ${sizeMb} MB y el servidor solo acepta hasta ${maxMb} MB. Comprímelo o súbelo a YouTube y pega el link.`
      : `El video pesa ${sizeMb} MB y el máximo permitido es ${maxMb} MB. Comprímelo o súbelo a YouTube y pega el link.`
  }
  return null
}
