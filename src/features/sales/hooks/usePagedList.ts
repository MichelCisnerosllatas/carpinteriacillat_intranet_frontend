// src/features/sales/hooks/usePagedList.ts
'use client'

import { useCallback, useEffect, useState } from 'react'
import { getApiErrorMessage } from '@/shared/lib/api-errors'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'

export type PagedFilters = {
  search?: string
  branch_ids?: number[]
  date_from?: string
  date_to?: string
  page?: number
  per_page?: number
}

const EMPTY_FILTERS: PagedFilters = {
  search: undefined,
  branch_ids: undefined,
  date_from: undefined,
  date_to: undefined,
  page: 1,
  per_page: 10,
}

type LoadPage<T> = (filters: PagedFilters) => Promise<{ items: T[]; meta: MetaPaginationType }>

/**
 * Lista paginada con filtros de las páginas de "Facturación". Guarda su propio estado (no usa
 * useSaleListStore) para no mezclar sus filtros con los del listado de Ventas.
 *
 * `loadPage` debe venir de useCallback: la lista se vuelve a pedir cada vez que cambia.
 */
export function usePagedList<T>(loadPage: LoadPage<T>) {
  const [filters, setFilters] = useState<PagedFilters>(EMPTY_FILTERS)
  const [items, setItems] = useState<T[]>([])
  const [meta, setMeta] = useState<MetaPaginationType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Pide la lista al entrar y cada vez que cambian los filtros.
  useEffect(() => {
    // Si se cambia un filtro antes de que llegue la respuesta anterior, esa respuesta se ignora.
    let ignore = false

    loadPage(filters)
      .then((page) => {
        if (ignore) return
        setItems(page.items)
        setMeta(page.meta)
        setError(null)
      })
      .catch((err: any) => {
        if (!ignore) setError(getApiErrorMessage(err, 'No se pudo cargar la lista.'))
      })
      .finally(() => {
        if (!ignore) setIsLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [filters, loadPage])

  /** Cambia un filtro y vuelve a la página 1 (salvo que se cambie la página). */
  const changeFilters = useCallback((changes: PagedFilters) => {
    setIsLoading(true)
    setFilters((prev) => ({ ...prev, page: 1, ...changes }))
  }, [])

  const clearFilters = useCallback(() => changeFilters(EMPTY_FILTERS), [changeFilters])

  /** Vuelve a pedir la lista con los mismos filtros y en la misma página. */
  const refresh = useCallback(() => {
    setIsLoading(true)
    setFilters((prev) => ({ ...prev }))
  }, [])

  return { items, meta, filters, isLoading, error, refresh, changeFilters, clearFilters }
}

export type PagedList<T> = ReturnType<typeof usePagedList<T>>
