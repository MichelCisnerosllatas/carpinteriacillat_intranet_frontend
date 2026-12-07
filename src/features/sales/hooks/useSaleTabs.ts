// src/features/sales/hooks/useSaleTabs.ts
'use client'

import { useEffect } from 'react'
import { swalConfirm } from '@/shared/lib/swal'
import { toastInfo, toastWarning } from '@/shared/lib/toast'
import { useAuthStore } from '@/features/auth/stores/auth.store'
import { SaleTabsStorage } from '../storage/sale-tabs.storage'
import { useSalePosStore } from '../stores/useSalePosStore'
import { useSaleTabsStore } from '../stores/useSaleTabsStore'
import {
  MAX_SALE_TABS,
  SALE_TAB_EXPIRY_DAYS,
  dropExpiredTabs,
  getTabTitle,
  hasDraftContent,
  refreshOldIssueDates,
} from '../lib/sale-tabs'
import { useSaleTabsAutosave } from './useSaleTabsAutosave'

type Options = {
  /** Solo al CREAR ventas (editar una venta guardada no usa pestañas). */
  enabled: boolean
  /** true si se entró con `?proforma=` ("Convertir en venta"): la proforma va a una pestaña nueva. */
  openForProforma: boolean
}

/**
 * Pestañas de "Realizar venta": las restaura al entrar, las guarda solas y ofrece las acciones
 * de la barra (abrir, cambiar y cerrar) con sus avisos.
 *
 * IMPORTANTE: llamar DESPUÉS de `useSalePos` en el componente. Así su efecto de arranque corre
 * después del `reset()` de useSalePos y no se pisa la venta restaurada.
 */
export function useSaleTabs({ enabled, openForProforma }: Options) {
  const userId = useAuthStore((state) => state.session?.user.id ?? null)
  const hydrated = useSaleTabsStore((state) => state.hydrated && state.userId === userId)
  // Aviso "Tienes N ventas sin terminar" (vacío = no hay o ya se cerró). Vive en el store.
  const pendingNames = useSaleTabsStore((state) => state.pendingNames)

  // Arranque: lee lo guardado del usuario y lo pone en pantalla.
  //  1) descarta las pestañas abandonadas (más de 7 días sin cambios)
  //  2) las ventas de otro día pasan a fecha de hoy
  //  3) restaura y avisa si quedaron ventas sin terminar
  useEffect(() => {
    if (!enabled || !userId) return

    const saved = SaleTabsStorage.get(userId)
    const notExpired = saved ? dropExpiredTabs(saved) : null
    const refreshed = notExpired?.data ? refreshOldIssueDates(notExpired.data) : null

    // Ventas con datos (cliente, productos u observación) → aviso arriba del formulario.
    const namesWithData = (refreshed?.data.tabs ?? [])
      .filter((tab) => hasDraftContent(tab.draft))
      .map((tab) => getTabTitle(tab.draft))
    useSaleTabsStore.getState().setPendingNames(namesWithData)

    // Si se viene a convertir una proforma, lo que ya haya cargado en pantalla (o lo que cargue
    // en un momento) debe ir a una pestaña NUEVA, sin pisar a los clientes en cola.
    const incoming = openForProforma ? useSalePosStore.getState().getDraft() : null

    const store = useSaleTabsStore.getState()
    store.hydrate(userId, refreshed?.data ?? null)
    if (incoming) store.openNewTab(incoming, { ignoreLimit: true })

    if (notExpired && notExpired.dropped > 0) {
      toastInfo(
        'Ventas antiguas descartadas',
        `${notExpired.dropped === 1 ? 'Se descartó 1 venta' : `Se descartaron ${notExpired.dropped} ventas`} sin cambios por más de ${SALE_TAB_EXPIRY_DAYS} días.`
      )
    }

    if (refreshed && refreshed.updated > 0) {
      toastInfo(
        'Fecha de emisión actualizada',
        refreshed.updated === 1
          ? 'Una venta guardada era de otro día: su fecha de emisión pasó a hoy.'
          : `${refreshed.updated} ventas guardadas eran de otro día: su fecha de emisión pasó a hoy.`
      )
    }
  }, [enabled, userId])

  // Guardado automático en localStorage (solo cuando ya se restauró lo anterior).
  useSaleTabsAutosave(enabled && hydrated)

  const openNewTab = () => {
    if (!useSaleTabsStore.getState().openNewTab()) {
      toastWarning(
        `Máximo ${MAX_SALE_TABS} ventas a la vez`,
        'Emite o cierra una venta para abrir otra.'
      )
    }
  }

  /** Alt+1..8: activa la pestaña en esa posición (si existe). */
  const selectTabByIndex = (index: number) => {
    const tab = useSaleTabsStore.getState().tabs[index]
    if (tab) useSaleTabsStore.getState().switchTab(tab.id)
  }

  /** Cierra la pestaña; si tiene datos, primero pregunta. */
  const closeTab = async (tabId: string) => {
    const { tabs, activeTabId, closeTab: close } = useSaleTabsStore.getState()
    const tab = tabs.find((t) => t.id === tabId)
    if (!tab) return

    // La activa se lee de la pantalla (su copia en `tabs` puede estar desactualizada).
    const draft = tabId === activeTabId ? useSalePosStore.getState().getDraft() : tab.draft

    if (hasDraftContent(draft)) {
      const ok = await swalConfirm({
        title: '¿Cerrar esta venta?',
        text: `Se perderán los datos de "${getTabTitle(draft)}".`,
        confirmText: 'Sí, cerrar',
        danger: true,
      })
      if (!ok) return
    }
    close(tabId)
  }

  /** Aviso → "Continuar": solo se cierra el aviso. */
  const dismissPendingNotice = () => useSaleTabsStore.getState().setPendingNames([])

  /** Aviso → "Descartar todas": pregunta y deja una sola venta en blanco. */
  const discardAllTabs = async () => {
    const ok = await swalConfirm({
      title: '¿Descartar todas las ventas sin terminar?',
      text: 'Se borrarán los clientes y productos de todas las pestañas. No se puede deshacer.',
      confirmText: 'Sí, descartar',
      danger: true,
    })
    if (!ok) return
    // discardAll también cierra el aviso (pendingNames = []).
    useSaleTabsStore.getState().discardAll()
  }

  return {
    hydrated,
    openNewTab,
    selectTabByIndex,
    closeTab,
    pendingNames,
    dismissPendingNotice,
    discardAllTabs,
  }
}
