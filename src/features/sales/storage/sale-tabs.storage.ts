// src/features/sales/storage/sale-tabs.storage.ts
// Guarda las pestañas de "Realizar venta" en localStorage, una lista POR USUARIO: si otro
// cajero entra en la misma PC no ve las ventas a medias del anterior.
// Así, si se refresca el navegador o se va el internet, las ventas a medio llenar no se pierden.
import type { SaleTabsData } from '@/features/sales/lib/sale-tabs'

const KEY_PREFIX = 'sale_pos_tabs_'
// Si algún día cambia la forma de los datos guardados, se sube este número y lo viejo se descarta.
const VERSION = 1
const isBrowser = (): boolean => typeof window !== 'undefined'
const keyFor = (userId: number) => `${KEY_PREFIX}${userId}`

type StoredValue = { version: number; data: SaleTabsData }

// ¿Tiene la forma esperada? (versión correcta, al menos una pestaña y cada una con su carrito)
const isValid = (value: any): value is StoredValue => {
  const data = value?.data
  return (
    value?.version === VERSION &&
    Array.isArray(data?.tabs) &&
    data.tabs.length > 0 &&
    typeof data.activeTabId === 'string' &&
    data.tabs.every((tab: any) => typeof tab?.id === 'string' && Array.isArray(tab?.draft?.lines))
  )
}

export const SaleTabsStorage = {
  set: (userId: number, data: SaleTabsData): void => {
    if (!isBrowser()) return
    try {
      const value: StoredValue = { version: VERSION, data }
      localStorage.setItem(keyFor(userId), JSON.stringify(value))
    } catch {
      // localStorage lleno o bloqueado: la venta sigue en pantalla, solo no se podrá restaurar.
    }
  },

  // Devuelve null si no hay nada guardado, si está dañado o si es de una versión vieja.
  get: (userId: number): SaleTabsData | null => {
    if (!isBrowser()) return null

    const raw = localStorage.getItem(keyFor(userId))
    if (!raw) return null

    try {
      const value = JSON.parse(raw)
      if (!isValid(value)) {
        localStorage.removeItem(keyFor(userId))
        return null
      }
      return value.data
    } catch {
      localStorage.removeItem(keyFor(userId))
      return null
    }
  },

  clear: (userId: number): void => {
    if (!isBrowser()) return
    localStorage.removeItem(keyFor(userId))
  },
}
