// Portada del trabajo = la PRIMERA foto VISIBLE de la galería (igual que en Muebles: para cambiarla
// se arrastra otra foto al primer lugar). El backend sigue recibiendo `id_image`; el formulario lo
// calcula al guardar con `getCoverImageId`.

type PhotoLike = { id_image: number; visible: boolean }

/** Posición de la foto que es portada, o -1 si no hay fotos visibles. */
export const getCoverPhotoIndex = (photos: PhotoLike[]): number => photos.findIndex((p) => p.visible)

/** `id_image` que se manda como portada (null = sin fotos visibles). */
export const getCoverImageId = (photos: PhotoLike[]): number | null => {
  const index = getCoverPhotoIndex(photos)
  return index >= 0 ? photos[index].id_image : null
}

/**
 * Trabajos guardados antes de esta regla: la portada podía ser cualquier imagen del banco. Al
 * editarlos se pone esa portada como primera foto (moviéndola si ya estaba en la galería, o
 * agregándola si no) para que no cambie sin querer al guardar.
 */
export function putCoverFirst<T extends PhotoLike>(photos: T[], coverId: number | null, makePhoto: () => T | null): T[] {
  if (coverId == null) return photos
  const index = photos.findIndex((p) => p.id_image === coverId)
  if (index === 0) return photos
  if (index > 0) {
    const cover = { ...photos[index], visible: true }
    return [cover, ...photos.slice(0, index), ...photos.slice(index + 1)]
  }
  const created = makePhoto()
  return created ? [created, ...photos] : photos
}
