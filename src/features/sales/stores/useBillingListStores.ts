import { ACCEPTED_STATUSES, VOIDED_STATUSES } from '../data/billing'
import type { Sale } from '../data/schema'
import { salesService } from '../services/sales.service'
import { createPagedListStore } from './createPagedListStore'
import { mapSaleFromApi } from './useSaleListStore'

/** Listado de ventas que están en alguno de esos estados de SUNAT. */
const createBillingListStore = (statuses: string[]) =>
  createPagedListStore<Sale>(async (filters) => {
    const { search, payment_status, branch_ids, date_from, date_to, page, per_page } = filters
    const res = await salesService.getList({
      search,
      payment_status,
      branch_ids,
      date_from,
      date_to,
      page,
      per_page,
      billing_status: statuses,
    })
    return { items: res.data.map(mapSaleFromApi), meta: res.meta }
  })

// Cada pantalla tiene el suyo para no mezclar sus filtros.
/** "Ventas facturadas". */
export const useAcceptedSalesStore = createBillingListStore(ACCEPTED_STATUSES)
/** "Ventas anuladas". */
export const useVoidedSalesStore = createBillingListStore(VOIDED_STATUSES)
