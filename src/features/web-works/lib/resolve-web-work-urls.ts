import { buildImageUrl } from '@/shared/lib/images/buildImageUrl'
import type { WebWorkApiItem, WebWorkImageRefApi } from '../model/webworkget.dto'

const resolveRef = (ref: WebWorkImageRefApi | null | undefined): WebWorkImageRefApi | null =>
  ref ? { ...ref, url: buildImageUrl(ref.url) } : null

/**
 * El backend manda las `url` de portada, fotos y pares como ruta relativa del storage
 * ("images/x.jpg"); aquí se convierten a URL cargable con `NEXT_PUBLIC_IMAGE_URL`. Si ya
 * llegan absolutas (datos viejos o externos) se dejan igual. Se aplica en el service para
 * que todo consumidor (stores, formulario, secciones) reciba la URL ya resuelta.
 */
export const resolveWebWorkUrls = (item: WebWorkApiItem): WebWorkApiItem => ({
  ...item,
  cover: resolveRef(item.cover),
  images: item.images?.map((img) => ({ ...img, url: buildImageUrl(img.url) })),
  pairs: item.pairs?.map((p) => ({ ...p, before: resolveRef(p.before), after: resolveRef(p.after) })),
  // Póster de cada video: ruta relativa de IMAGEN. El `video_patch` se resuelve al reproducir (buildVideoUrl).
  videos: item.videos?.map((v) => (v.video ? { ...v, video: { ...v.video, poster_url: buildImageUrl(v.video.poster_url) } } : v)),
})
