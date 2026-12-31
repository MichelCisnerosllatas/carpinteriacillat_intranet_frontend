'use client'

// «Elegir del banco»: busca entre los videos ACTIVOS del banco y avisa con `onPick` al elegir uno.

import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Film, Loader2, RefreshCw, Search } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import type { VideoApiItem } from '../../model/videoget.dto'
import { useVideoSelectStore } from '../../stores/useVideoSelectStore'
import { VideoBankPickerItem } from './video-bank-picker-item'

interface VideoBankPickerProps {
  onPick: (item: VideoApiItem) => void
  /** id_video que ya están en la lista (se muestran deshabilitados). */
  excludeIds?: number[]
}

export function VideoBankPicker({ onPick, excludeIds = [] }: VideoBankPickerProps) {
  const { options, search: storeSearch, page, lastPage, total, isLoading, isError, load, setForceReload } = useVideoSelectStore()
  const [search, setSearch] = useState(storeSearch)
  const timer = useRef<number | null>(null)

  useEffect(() => { void load() }, [])

  const handleSearch = (q: string) => {
    setSearch(q)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => { void load({ search: q, page: 1 }) }, 400)
  }

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => handleSearch(e.target.value)} placeholder="Buscar en el banco de videos..." className="h-8 pl-8" />
      </div>

      {isError ? (
        <div className="flex flex-col items-center gap-2 py-6 text-sm text-muted-foreground">
          No se pudieron cargar los videos.
          <Button type="button" variant="outline" size="sm" onClick={() => { setForceReload(true); void load() }}>
            <RefreshCw className="mr-1 size-4" />Reintentar
          </Button>
        </div>
      ) : isLoading && options.length === 0 ? (
        <div className="flex items-center justify-center py-8 text-muted-foreground"><Loader2 className="size-5 animate-spin" /></div>
      ) : options.length === 0 ? (
        <div className="flex flex-col items-center gap-1 py-8 text-center text-sm text-muted-foreground">
          <Film className="size-6" />
          {search.trim() ? 'No hay videos activos con esa búsqueda.' : 'El banco no tiene videos activos todavía.'}
        </div>
      ) : (
        <div className={isLoading ? 'pointer-events-none opacity-60' : undefined}>
          <div className="grid max-h-[50vh] grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2 overflow-y-auto pr-1">
            {options.map((item) => (
              <VideoBankPickerItem
                key={item.id_video}
                item={item}
                alreadyAdded={excludeIds.includes(item.id_video)}
                onPick={() => onPick(item)}
              />
            ))}
          </div>
        </div>
      )}

      {lastPage > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{total} video(s) · página {page} de {lastPage}</span>
          <div className="flex gap-1">
            <Button type="button" variant="outline" size="icon" className="size-7" disabled={page <= 1 || isLoading} onClick={() => void load({ page: page - 1 })} aria-label="Página anterior">
              <ChevronLeft className="size-4" />
            </Button>
            <Button type="button" variant="outline" size="icon" className="size-7" disabled={page >= lastPage || isLoading} onClick={() => void load({ page: page + 1 })} aria-label="Página siguiente">
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
