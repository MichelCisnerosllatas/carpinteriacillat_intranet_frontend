'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { GalleryImages } from './use-gallery-images'

interface GalleryImagesPaginationProps {
  gallery: GalleryImages
}

/** FOOTER de la pestaña «Galería»: total y páginas. */
export function GalleryImagesPagination({ gallery }: GalleryImagesPaginationProps) {
  const { page, lastPage, total, isLoading, fetchPage } = gallery
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <Button type="button" variant="outline" size="icon" className="size-7" disabled={page <= 1 || isLoading} onClick={() => fetchPage(page - 1)} aria-label="Página anterior">
        <ChevronLeft className="size-4" />
      </Button>
      <span className="tabular-nums">{page} / {lastPage}</span>
      <Button type="button" variant="outline" size="icon" className="size-7" disabled={page >= lastPage || isLoading} onClick={() => fetchPage(page + 1)} aria-label="Página siguiente">
        <ChevronRight className="size-4" />
      </Button>
      <span className="hidden sm:inline">· {total} imagen{total === 1 ? '' : 'es'}</span>
    </div>
  )
}
