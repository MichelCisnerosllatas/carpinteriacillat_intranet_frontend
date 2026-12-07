// src/features/sales/lib/sale-tabs/drop-expired-tabs.ts
import { SALE_TAB_EXPIRY_DAYS, type SaleTabsData } from './types'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Descarta las pestañas abandonadas: sin cambios por más de 7 días (SALE_TAB_EXPIRY_DAYS).
 * Así no se acumulan ventas que nunca se emitieron ni se cerraron.
 *
 * Devuelve los datos sin esas pestañas (null si no quedó ninguna) y cuántas se descartaron.
 */
export function dropExpiredTabs(data: SaleTabsData): {
  data: SaleTabsData | null
  dropped: number
} {
  const limit = Date.now() - SALE_TAB_EXPIRY_DAYS * DAY_MS

  // Sin `updatedAt` (guardadas antes de este cambio): se conservan.
  const tabs = data.tabs.filter((tab) => (tab.updatedAt ?? Date.now()) >= limit)
  const dropped = data.tabs.length - tabs.length

  if (tabs.length === 0) return { data: null, dropped }

  // Si se descartó la activa, pasa a ser la primera que quedó.
  const activeTabId = tabs.some((t) => t.id === data.activeTabId) ? data.activeTabId : tabs[0].id
  return { data: { tabs, activeTabId }, dropped }
}
