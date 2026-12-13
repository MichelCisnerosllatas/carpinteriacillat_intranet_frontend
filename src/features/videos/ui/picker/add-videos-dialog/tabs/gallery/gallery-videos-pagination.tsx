'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useVideoSelectStore } from '../../../../../stores/useVideoSelectStore'

/** FOOTER de la pestaña «Galería» de videos: total y páginas (se oculta con una sola página). */
export function GalleryVideosPagination() {
  const { page, lastPage, total, isLoading, load } = useVideoSelectStore()
  if (lastPage <= 1) return null
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <Button type="button" variant="outline" size="icon" className="size-7" disabled={page <= 1 || isLoading} onClick={() => void load({ page: page - 1 })} aria-label="Página anterior">
        <ChevronLeft className="size-4" />
      </Button>
      <span className="tabular-nums">{page} / {lastPage}</span>
      <Button type="button" variant="outline" size="icon" className="size-7" disabled={page >= lastPage || isLoading} onClick={() => void load({ page: page + 1 })} aria-label="Página siguiente">
        <ChevronRight className="size-4" />
      </Button>
      <span className="hidden sm:inline">· {total} video{total === 1 ? '' : 's'}</span>
    </div>
  )
}
