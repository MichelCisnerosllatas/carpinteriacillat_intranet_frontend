'use client'

// Pestaña «Galería» (BODY del modal): solo la grilla. La búsqueda va en el header
// (GalleryImagesToolbar) y la paginación en el footer (GalleryImagesPagination). Sin scroll
// propio: el que hace scroll es el body del modal.

import { AlertCircle, ImageOff, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { ImageApiItem } from '../../../../../model/imageget.dto'
import type { GalleryImages } from './use-gallery-images'
import { GalleryImageTile } from './gallery-image-tile'

interface GalleryImagesTabProps {
  gallery: GalleryImages
  /** id_image que ya están en la lista de destino (se muestran deshabilitadas). */
  existingIds: number[]
  selectedIds: Set<number>
  onToggle: (item: ImageApiItem) => void
}

export function GalleryImagesTab({ gallery, existingIds, selectedIds, onToggle }: GalleryImagesTabProps) {
  const { items, isLoading, isError, search, page, fetchPage } = gallery

  if (isError) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
        <AlertCircle className="size-5 text-destructive" />
        No se pudieron cargar las imágenes.
        <Button type="button" variant="outline" size="sm" onClick={() => fetchPage(page)}>
          <RefreshCw className="mr-1 size-4" />Reintentar
        </Button>
      </div>
    )
  }

  if (isLoading && items.length === 0) {
    return <div className="flex min-h-[260px] items-center justify-center text-muted-foreground"><Loader2 className="size-5 animate-spin" /></div>
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-1 text-sm text-muted-foreground">
        <ImageOff className="size-5" />
        {search.trim() ? 'No hay imágenes con esa búsqueda.' : 'El banco no tiene imágenes todavía.'}
      </div>
    )
  }

  return (
    <div className={isLoading ? 'pointer-events-none opacity-60' : undefined}>
      <div className="grid grid-cols-3 gap-2 p-0.5 sm:grid-cols-6">
        {items.map((item) => (
          <GalleryImageTile
            key={item.id_image}
            item={item}
            alreadyAdded={existingIds.includes(item.id_image)}
            selected={selectedIds.has(item.id_image)}
            onToggle={() => onToggle(item)}
          />
        ))}
      </div>
    </div>
  )
}
