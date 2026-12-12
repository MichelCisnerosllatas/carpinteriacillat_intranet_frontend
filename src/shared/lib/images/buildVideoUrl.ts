// src/shared/lib/images/buildVideoUrl.ts

const VIDEO_BASE_URL = process.env.NEXT_PUBLIC_VIDEO_URL ?? ''

// Igual que en buildImageUrl: "http://", "https://" o protocolo-relativo "//host/..." ya son absolutas.
const ABSOLUTE_URL_RE = /^(?:[a-z][a-z0-9+.-]*:)?\/\//i

/**
 * Resuelve el `video_patch` (ruta RELATIVA en el disco de medios, ver contrato de videos §6) a una
 * URL que un <video> pueda cargar, usando `NEXT_PUBLIC_VIDEO_URL`. Si ya es absoluta se deja igual
 * (así, si mañana los videos salen de otro servidor/CDN, el backend puede mandar la URL completa).
 * Si la ruta llega con el prefijo "storage/" se quita para no duplicarlo.
 *
 * `NEXT_PUBLIC_VIDEO_URL` apunta a `/media` del backend (MediaController), no a `/storage`:
 * `/media` responde peticiones por rango (Range → 206 Partial Content), que el <video> necesita
 * para adelantar/retroceder; `php artisan serve` no las soporta en `/storage`. En producción
 * puede apuntar a `/storage` o a un CDN si el servidor web ya maneja rangos (nginx/Apache lo hacen).
 */
export const buildVideoUrl = (path?: string | null): string | null => {
  if (!path) return null

  const trimmed = path.trim()
  if (!trimmed) return null

  if (ABSOLUTE_URL_RE.test(trimmed)) return trimmed

  const relative = trimmed.replace(/^\/+/, '').replace(/^storage\//i, '')
  return `${VIDEO_BASE_URL.replace(/\/$/, '')}/${relative}`
}
