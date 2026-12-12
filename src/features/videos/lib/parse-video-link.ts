// Detección de links de video. Replica EXACTAMENTE las reglas del contrato de videos §2
// (las mismas que `VideoLinkParser` en el backend, que además acepta www.youtube-nocookie.com,
// www.vimeo.com, `/watch/` con barra final y Drive `/open/` y `/uc/` con barra: los segmentos del
// path se comparan sin vacíos, así que esas variantes ya entran). Solo http(s)://. El backend vuelve a detectar al guardar:
// esto es solo para avisar en vivo al usuario mientras pega el link.

import type { VideoSource } from '../model/videoget.dto'

export type ParsedVideoLink = {
  source: VideoSource
  /** Id del proveedor; null para `url` (enlace directo a un archivo). */
  externalId: string | null
  /** El link tal como se pegó (sin espacios alrededor). */
  url: string
}

const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com']
const YOUTUBE_SHORT_HOST = 'youtu.be'
const VIMEO_HOSTS = ['vimeo.com', 'www.vimeo.com']
const VIMEO_PLAYER_HOST = 'player.vimeo.com'
const DRIVE_HOST = 'drive.google.com'

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/
const VIMEO_ID_RE = /^\d+$/
const DRIVE_ID_RE = /^[A-Za-z0-9_-]{10,}$/
const DIRECT_FILE_RE = /\.(mp4|webm|mov)$/i

/** Segmentos del path sin vacíos: "/shorts/abc/" → ["shorts", "abc"]. */
const pathSegments = (u: URL): string[] => u.pathname.split('/').filter(Boolean)

const parseYouTube = (u: URL, host: string): string | null => {
  if (host === YOUTUBE_SHORT_HOST) {
    // youtu.be/ID
    const id = pathSegments(u)[0] ?? ''
    return YOUTUBE_ID_RE.test(id) ? id : null
  }
  if (!YOUTUBE_HOSTS.includes(host)) return null

  const segments = pathSegments(u)
  // watch?v=ID
  if (segments.length === 1 && segments[0] === 'watch') {
    const id = u.searchParams.get('v') ?? ''
    return YOUTUBE_ID_RE.test(id) ? id : null
  }
  // /shorts/ID, /embed/ID, /live/ID, /v/ID
  if (segments.length >= 2 && ['shorts', 'embed', 'live', 'v'].includes(segments[0])) {
    return YOUTUBE_ID_RE.test(segments[1]) ? segments[1] : null
  }
  return null
}

const parseVimeo = (u: URL, host: string): string | null => {
  const segments = pathSegments(u)
  if (host === VIMEO_PLAYER_HOST) {
    // player.vimeo.com/video/{digits}
    return segments[0] === 'video' && VIMEO_ID_RE.test(segments[1] ?? '') ? segments[1] : null
  }
  if (!VIMEO_HOSTS.includes(host)) return null
  // vimeo.com/{digits}
  if (segments.length >= 1 && VIMEO_ID_RE.test(segments[0])) return segments[0]
  // vimeo.com/channels/x/{digits}
  if (segments[0] === 'channels' && segments.length >= 3 && VIMEO_ID_RE.test(segments[2])) return segments[2]
  return null
}

const parseDrive = (u: URL, host: string): string | null => {
  if (host !== DRIVE_HOST) return null
  const segments = pathSegments(u)
  // drive.google.com/file/d/{ID}/...
  if (segments[0] === 'file' && segments[1] === 'd') {
    const id = segments[2] ?? ''
    return DRIVE_ID_RE.test(id) ? id : null
  }
  // drive.google.com/open?id={ID} | drive.google.com/uc?id={ID}
  if (segments.length === 1 && (segments[0] === 'open' || segments[0] === 'uc')) {
    const id = u.searchParams.get('id') ?? ''
    return DRIVE_ID_RE.test(id) ? id : null
  }
  return null
}

/**
 * Detecta el proveedor de un link de video. Devuelve null si no se reconoce (mostrar
 * `INVALID_VIDEO_LINK_MESSAGE`). Solo acepta links http(s).
 */
export function parseVideoLink(raw: string | null | undefined): ParsedVideoLink | null {
  const value = (raw ?? '').trim()
  if (!value) return null

  let u: URL
  try {
    u = new URL(value)
  } catch {
    return null
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null

  const host = u.hostname.toLowerCase()

  const youtubeId = parseYouTube(u, host)
  if (youtubeId) return { source: 'youtube', externalId: youtubeId, url: value }

  const vimeoId = parseVimeo(u, host)
  if (vimeoId) return { source: 'vimeo', externalId: vimeoId, url: value }

  const driveId = parseDrive(u, host)
  if (driveId) return { source: 'drive', externalId: driveId, url: value }

  // Cualquier otra URL cuyo path termine en .mp4/.webm/.mov (la query no cuenta: `u.pathname` no la incluye)
  if (DIRECT_FILE_RE.test(u.pathname)) return { source: 'url', externalId: null, url: value }

  return null
}
