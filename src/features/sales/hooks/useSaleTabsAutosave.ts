// src/features/sales/hooks/useSaleTabsAutosave.ts
'use client'

import { useEffect } from 'react'
import { SaleTabsStorage } from '../storage/sale-tabs.storage'
import { useSalePosStore } from '../stores/useSalePosStore'
import { useSaleTabsStore } from '../stores/useSaleTabsStore'

/** Espera tras el último cambio antes de guardar (para no escribir en cada tecla). */
const SAVE_DELAY_MS = 300

/**
 * Guarda las pestañas en localStorage cada vez que cambia algo: un dato de la venta en pantalla
 * (`useSalePosStore`) o las pestañas mismas (`useSaleTabsStore`).
 *
 * También guarda AL INSTANTE al salir de la pantalla o al cerrar/refrescar el navegador
 * (`pagehide`), para no perder el último cambio si aún no pasaron los 300 ms.
 */
export function useSaleTabsAutosave(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return

    let timer: number | undefined

    const save = () => {
      window.clearTimeout(timer)
      const { userId, hydrated, getSnapshot } = useSaleTabsStore.getState()
      if (!userId || !hydrated) return
      SaleTabsStorage.set(userId, getSnapshot())
    }

    const saveSoon = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(save, SAVE_DELAY_MS)
    }

    // `subscribe` avisa en cada cambio del store, sin provocar renders.
    const stopPos = useSalePosStore.subscribe(saveSoon)
    const stopTabs = useSaleTabsStore.subscribe(saveSoon)
    window.addEventListener('pagehide', save)

    return () => {
      stopPos()
      stopTabs()
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [enabled])
}
