// src/features/sales/lib/sale-tabs/create-empty-tab.ts
import { todayLocal } from '@/shared/lib/date'
import type { SaleDraft, SaleTab, SaleTabsData } from './types'

/** Una venta en blanco: lo que se ve al abrir "Realizar venta" o al pulsar "+". */
export function createEmptyDraft(): SaleDraft {
  return {
    client: null,
    isGenericClient: false,
    // null: el comprobante por defecto (Boleta) lo elige useSalePos cuando llegan los tipos.
    documentTypeId: null,
    issueDate: todayLocal(),
    currency: 'PEN',
    observation: '',
    // Apagado: que nadie le muestre al cliente una nota interna por olvido.
    showObservation: false,
    proforma: null,
    lines: [],
    paymentMode: 'full',
    paymentAmount: 0,
    // Efectivo por defecto: es el caso más común en caja y ahorra un paso.
    paymentMethod: 'EFECTIVO',
    installments: [],
    sellerId: null,
  }
}

// Contador para que dos pestañas creadas en el mismo milisegundo no tengan el mismo id.
let idCounter = 0

/** Pestaña nueva con una venta en blanco (o con la venta que se le pase). */
export function createEmptyTab(draft: SaleDraft = createEmptyDraft()): SaleTab {
  return { id: `tab-${Date.now()}-${idCounter++}`, draft, updatedAt: Date.now() }
}

/** Primera vez que se entra (o no había nada guardado): una sola pestaña "Nueva venta". */
export function createInitialTabsData(): SaleTabsData {
  const tab = createEmptyTab()
  return { tabs: [tab], activeTabId: tab.id }
}
