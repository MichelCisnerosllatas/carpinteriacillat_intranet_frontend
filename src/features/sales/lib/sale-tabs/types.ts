// src/features/sales/lib/sale-tabs/types.ts
import type { Installment } from '../installments'
import type { CartLine, PaymentMode, PosClient } from '../sale-pos/types'

/**
 * Todo lo que el cajero llena en "Realizar venta" para UN cliente: cliente, comprobante,
 * carrito y pago. Son los mismos datos de `useSalePosStore` (sin `saleId`, que solo se usa al
 * editar una venta ya guardada).
 */
export type SaleDraft = {
  client: PosClient | null
  isGenericClient: boolean
  documentTypeId: number | null
  /** "Y-m-d". */
  issueDate: string
  currency: string
  observation: string
  /** Mostrar la observación en el comprobante. Opcional: las pestañas guardadas antes no lo tienen. */
  showObservation?: boolean
  proforma: { id: number; code: string } | null
  lines: CartLine[]
  paymentMode: PaymentMode
  paymentAmount: number
  paymentMethod: string | null
  /** Cuotas (factura al crédito). Opcional: las pestañas guardadas antes no las tienen. */
  installments?: Installment[]
  sellerId: number | null
}

/** Una pestaña del formulario = un cliente en cola. */
export type SaleTab = {
  /** Id local (no es de la base de datos). */
  id: string
  /** Datos de la venta de esa pestaña. */
  draft: SaleDraft
  /** Último cambio (milisegundos, Date.now()). Sirve para descartar pestañas abandonadas.
   * Opcional: las guardadas antes de este campo no lo tienen. */
  updatedAt?: number
}

/** Lo que se guarda en localStorage (ver `storage/sale-tabs.storage.ts`). */
export type SaleTabsData = {
  tabs: SaleTab[]
  activeTabId: string
}

/** Máximo de pestañas abiertas a la vez. */
export const MAX_SALE_TABS = 8

/** Pestañas sin cambios por más de estos días se descartan solas al entrar. */
export const SALE_TAB_EXPIRY_DAYS = 7
