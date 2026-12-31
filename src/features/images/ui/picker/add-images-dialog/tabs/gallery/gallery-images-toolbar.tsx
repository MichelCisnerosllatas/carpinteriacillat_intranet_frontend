'use client'

import { Search } from 'lucide-react'
import { Input } from '@/shared/ui/input'
import type { GalleryImages } from './use-gallery-images'

interface GalleryImagesToolbarProps {
  gallery: GalleryImages
}

/** HEADER de la pestaña «Galería»: buscador del banco de imágenes. */
export function GalleryImagesToolbar({ gallery }: GalleryImagesToolbarProps) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={gallery.search} onChange={(e) => gallery.changeSearch(e.target.value)} placeholder="Buscar en el banco de imágenes..." className="h-8 pl-8" />
    </div>
  )
}
