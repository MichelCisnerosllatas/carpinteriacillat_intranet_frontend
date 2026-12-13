'use client'

// Pestaña «Galería» de videos (BODY del modal): solo la grilla de videos ACTIVOS del banco. La
// búsqueda va en el header (GalleryVideosToolbar) y la paginación en el footer
// (GalleryVideosPagination). Sin scroll propio: el que hace scroll es el body del modal.

import { useEffect } from 'react'
import { Film, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { VideoApiItem } from '../../../../../model/videoget.dto'
import { useVideoSelectStore } from '../../../../../stores/useVideoSelectStore'
import { GalleryVideoTile } from './gallery-video-tile'

interface GalleryVideosTabProps {
  /** id_video que ya están en la lista de destino (se muestran deshabilitados). */
  existingIds: number[]
  selectedIds: Set<number>
  onToggle: (item: VideoApiItem) => void
}

export function GalleryVideosTab({ existingIds, selectedIds, onToggle }: GalleryVideosTabProps) {
  const { options, search, isLoading, isError, load, setForceReload } = useVideoSelectStore()

  // Al montar: si se subieron videos en «Local», el store quedó marcado para volver a pedir.
  useEffect(() => { void load() }, [])

  if (isError) {
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
        No se pudieron cargar los videos.
        <Button type="button" variant="outline" size="sm" onClick={() => { setForceReload(true); void load() }}>
          <RefreshCw className="mr-1 size-4" />Reintentar
        </Button>
      </div>
    )
  }

  if (isLoading && options.length === 0) {
    return <div className="flex min-h-[240px] items-center justify-center text-muted-foreground"><Loader2 className="size-5 animate-spin" /></div>
  }

  if (options.length === 0) {
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center gap-1 text-center text-sm text-muted-foreground">
        <Film className="size-6" />
        {search.trim() ? 'No hay videos activos con esa búsqueda.' : 'El banco no tiene videos activos todavía.'}
      </div>
    )
  }

  return (
    <div className={isLoading ? 'pointer-events-none opacity-60' : undefined}>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
        {options.map((item) => (
          <GalleryVideoTile
            key={item.id_video}
            item={item}
            alreadyAdded={existingIds.includes(item.id_video)}
            selected={selectedIds.has(item.id_video)}
            onToggle={() => onToggle(item)}
          />
        ))}
      </div>
    </div>
  )
}
