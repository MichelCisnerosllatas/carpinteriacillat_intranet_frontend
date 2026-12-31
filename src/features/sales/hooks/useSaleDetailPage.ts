// src/features/sales/hooks/useSaleDetailPage.ts
'use client'

import { useEffect } from 'react'
import { useSaleListStore } from '../stores/useSaleListStore'

/**
 * Solo estado de React (venta cargada) para la vista de solo lectura `/sales/[id]` — a
 * diferencia de `useProformaDetailPage`, sales no tiene motor de PDF, así que no hay nada que
 * pedir en segundo plano ni ningún tab que gestionar.
 *
 * Siempre se refresca contra el backend al entrar — si el usuario acaba de agregar/editar
 * líneas de detalle o registrar un pago desde el formulario, la copia cacheada en la lista
 * puede estar desfasada (los totales se recalculan en el servidor). El ítem cacheado solo se
 * usa para pintar algo de inmediato mientras llega la respuesta fresca.
 */
export function useSaleDetailPage(id: string) {
  const { currentItem, items, setCurrentItem, loadOne, isFetchingOne, oneError } =
    useSaleListStore()

  useEffect(() => {
    const cached = items.find((i) => String(i.id) === id)
    if (cached) setCurrentItem(cached)
    void loadOne(Number(id))
  }, [id])

  const item = currentItem && String(currentItem.id) === id ? currentItem : null

  const handleRefresh = () => {
    return loadOne(Number(id)).then(() => undefined)
  }

  return { item, isFetching: isFetchingOne, error: oneError, handleRefresh }
}
