// src/features/sales/storage/sale-tabs-notice.storage.ts
// ¿Este usuario ya vio el aviso "Tienes N ventas sin terminar" en esta sesión del navegador?
// Así el modal sale UNA vez y no cada vez que vuelve del listado a "Realizar venta".
// Vuelve a salir al cerrar el navegador o al cerrar sesión (ver SessionFlagsStorage).
import { SessionFlagsStorage } from '@/shared/config/session-flags.storage'

const flagFor = (userId: number) => `sale_pending_notice_${userId}`

export const SaleTabsNoticeStorage = {
  wasSeen: (userId: number): boolean => SessionFlagsStorage.has(flagFor(userId)),
  markSeen: (userId: number): void => SessionFlagsStorage.set(flagFor(userId)),
  clear: (userId: number): void => SessionFlagsStorage.clear(flagFor(userId)),
}
