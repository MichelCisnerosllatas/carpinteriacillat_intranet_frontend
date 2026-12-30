// src/features/sales/hooks/useBillingList.ts
'use client'

import { useCallback } from 'react'
import type { Sale } from '../data/schema'
import { salesService } from '../services/sales.service'
import { mapSaleFromApi } from '../stores/useSaleListStore'
import { usePagedList, type PagedFilters } from './usePagedList'

/** Ventas según su estado en SUNAT ("Ventas facturadas", "Ventas anuladas"). */
export function useBillingList(statuses: string[]) {
  const loadPage = useCallback(
    async (filters: PagedFilters) => {
      const res = await salesService.getList({ ...filters, billing_status: statuses })
      return { items: res.data.map(mapSaleFromApi), meta: res.meta }
    },
    [statuses]
  )

  return usePagedList<Sale>(loadPage)
}
