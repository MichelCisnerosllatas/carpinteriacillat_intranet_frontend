import { refreshList } from '@/shared/lib/list-refresh/refresh-list'
import { ACCEPTED_STATUSES } from '../data/billing'
import { useAcceptedSalesStore, useVoidedSalesStore } from './useBillingListStores'
import { useSaleListStore } from './useSaleListStore'

/** Quién puede ver "Ventas facturadas" y "Ventas anuladas" (igual que en el menú). */
const BILLING_LISTS_PERMISSION = ['billing.view', 'sales.view']

/**
 * Después de guardar una venta: actualiza "Ventas" y, si SUNAT la aceptó, también "Ventas
 * facturadas", porque la venta pasó de un listado al otro.
 */
export async function refreshSaleLists(billingStatus?: string): Promise<void> {
  const wasAccepted = ACCEPTED_STATUSES.includes(billingStatus ?? '')
  await Promise.all([
    refreshList(useSaleListStore, 'sales.view'),
    wasAccepted ? refreshList(useAcceptedSalesStore, BILLING_LISTS_PERMISSION) : undefined,
  ])
}

/** Después de anular en SUNAT: la venta pasó de "Ventas facturadas" a "Ventas anuladas". */
export async function refreshVoidedLists(): Promise<void> {
  await Promise.all([
    refreshList(useAcceptedSalesStore, BILLING_LISTS_PERMISSION),
    refreshList(useVoidedSalesStore, BILLING_LISTS_PERMISSION),
  ])
}
