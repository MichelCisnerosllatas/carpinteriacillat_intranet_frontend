// src/features/sales/lib/sale-tabs/refresh-old-issue-dates.ts
import { todayLocal } from '@/shared/lib/date'
import type { SaleTabsData } from './types'

/**
 * Pestañas restauradas de un día anterior: su fecha de emisión pasa a HOY, para no emitir una
 * venta con la fecha de ayer por descuido. Devuelve los datos corregidos y cuántas cambió
 * (para avisar al usuario).
 */
export function refreshOldIssueDates(data: SaleTabsData): { data: SaleTabsData; updated: number } {
  const today = todayLocal()
  let updated = 0

  const tabs = data.tabs.map((tab) => {
    // Las fechas "Y-m-d" se pueden comparar como texto: "2026-12-06" < "2026-12-07".
    if (tab.draft.issueDate >= today) return tab
    updated++
    return { ...tab, draft: { ...tab.draft, issueDate: today } }
  })

  return { data: { ...data, tabs }, updated }
}
