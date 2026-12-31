// src/features/sales/hooks/useNoteSaleSearch.ts
'use client'

import { useEffect, useState } from 'react'
import { ACCEPTED_STATUSES } from '../data/billing'
import type { Sale } from '../data/schema'
import { salesService } from '../services/sales.service'
import { mapSaleFromApi } from '../stores/useSaleListStore'

const WAIT_MS = 300
const MAX_RESULTS = 20

type Result = { key: string; sales: Sale[]; failed: boolean }

/**
 * Facturas y boletas que admiten una nota (aceptadas por SUNAT), para la lista del campo "Factura o
 * boleta". Con un cliente elegido, solo salen las suyas.
 */
export function useNoteSaleSearch(clientId: number | null, search: string) {
  const [result, setResult] = useState<Result | null>(null)
  // Dice a qué búsqueda pertenece el resultado: así nunca se muestran ventas de otro cliente.
  const key = `${clientId ?? ''}|${search.trim()}`

  useEffect(() => {
    let ignore = false
    // Espera a que se deje de escribir.
    const timer = window.setTimeout(() => {
      salesService
        .getList({
          client_id: clientId ?? undefined,
          search: search.trim(),
          billing_status: ACCEPTED_STATUSES,
          per_page: MAX_RESULTS,
        })
        .then((res) => {
          if (!ignore) setResult({ key, sales: res.data.map(mapSaleFromApi), failed: false })
        })
        .catch(() => {
          if (!ignore) setResult({ key, sales: [], failed: true })
        })
    }, WAIT_MS)

    return () => {
      ignore = true
      window.clearTimeout(timer)
    }
  }, [key, clientId, search])

  const isSearching = result?.key !== key
  return {
    sales: isSearching ? [] : result.sales,
    isSearching,
    failed: !isSearching && result.failed,
  }
}
