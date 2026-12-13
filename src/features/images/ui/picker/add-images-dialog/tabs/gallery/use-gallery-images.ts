'use client'

// Estado de la pestaña «Galería» de AddImagesDialog (GET /v1/intranet/image con búsqueda y
// paginación). Vive en el diálogo y no en la pestaña: la búsqueda va en el header, la grilla en el
// body y la paginación en el footer del modal.

import { useEffect, useRef, useState } from 'react'
import { imagesService } from '../../../../../services/images.service'
import type { ImageApiItem } from '../../../../../model/imageget.dto'

const PER_PAGE = 24

export function useGalleryImages(open: boolean) {
  const [search, setSearch] = useState('')
  const [items, setItems] = useState<ImageApiItem[]>([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  // Empieza cargando: la primera página se pide al abrir
  const [isLoading, setIsLoading] = useState(true)
  const [isError, setIsError] = useState(false)
  const timer = useRef<number | null>(null)
  const requestId = useRef(0)

  /** Pide una página; solo aplica la respuesta de la última petición (búsquedas rápidas). */
  const request = (p: number, q: string) => {
    const current = ++requestId.current
    const params = { page: p, per_page: PER_PAGE, ...(q.trim() ? { search: q.trim() } : {}) } as Parameters<typeof imagesService.getList>[0]
    return imagesService.getList(params)
      .then((res) => {
        if (current !== requestId.current) return
        if (!res.success) { setIsError(true); return }
        setItems(res.data)
        setPage(res.meta?.current_page ?? p)
        setLastPage(res.meta?.last_page ?? 1)
        setTotal(res.meta?.total ?? res.data.length)
      })
      .catch(() => { if (current === requestId.current) setIsError(true) })
      .finally(() => { if (current === requestId.current) setIsLoading(false) })
  }

  const fetchPage = (p: number, q = search) => {
    setIsLoading(true)
    setIsError(false)
    void request(p, q)
  }

  // Al abrir el diálogo se pide la primera página (el estado ya quedó limpio al cerrar).
  useEffect(() => { if (open) void request(1, '') }, [open])
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  const changeSearch = (q: string) => {
    setSearch(q)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => fetchPage(1, q), 400)
  }

  /** Vuelve a pedir la página actual (p. ej. tras subir imágenes en «Local»). */
  const refresh = () => fetchPage(page)

  /** Al cerrar el diálogo: limpio para la próxima vez. */
  const reset = () => {
    if (timer.current) window.clearTimeout(timer.current)
    requestId.current++
    setSearch('')
    setItems([])
    setPage(1)
    setLastPage(1)
    setTotal(0)
    setIsLoading(true)
    setIsError(false)
  }

  return { search, changeSearch, items, page, lastPage, total, isLoading, isError, fetchPage, refresh, reset }
}

export type GalleryImages = ReturnType<typeof useGalleryImages>
