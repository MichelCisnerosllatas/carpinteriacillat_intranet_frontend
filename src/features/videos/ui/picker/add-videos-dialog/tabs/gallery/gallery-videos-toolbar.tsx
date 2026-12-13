'use client'

import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/shared/ui/input'
import { useVideoSelectStore } from '../../../../../stores/useVideoSelectStore'

/** HEADER de la pestaña «Galería» de videos: buscador del banco (videos activos). */
export function GalleryVideosToolbar() {
  const { search: storeSearch, load } = useVideoSelectStore()
  const [search, setSearch] = useState(storeSearch)
  const timer = useRef<number | null>(null)

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  const handleSearch = (q: string) => {
    setSearch(q)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => { void load({ search: q, page: 1 }) }, 400)
  }

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={search} onChange={(e) => handleSearch(e.target.value)} placeholder="Buscar en el banco de videos..." className="pl-8" />
    </div>
  )
}
