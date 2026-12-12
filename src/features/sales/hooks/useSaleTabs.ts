// src/features/sales/hooks/useSaleTabs.ts
'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { swalConfirm } from '@/shared/lib/swal'
import { toastInfo, toastWarning } from '@/shared/lib/toast'
import { useAuthStore } from '@/features/auth/stores/auth.store'
import { SaleTabsStorage } from '../storage/sale-tabs.storage'
import { SaleTabsNoticeStorage } from '../storage/sale-tabs-notice.storage'
// Directo (no por el index de lib/sale-tabs): usa SweetAlert, solo navegador.
import { confirmPendingSales } from '../lib/sale-tabs/confirm-pending-sales'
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
  /** true si se entró con `?new=1` (botón "Nueva venta" del listado): arranca en una pestaña vacía. */
  startNew: boolean
}

/**
 * Pestañas de "Realizar venta": las restaura al entrar, las guarda solas y ofrece las acciones
 * de la barra (abrir, cambiar y cerrar) con sus avisos.
 *
 * IMPORTANTE: llamar DESPUÉS de `useSalePos` en el componente. Así su efecto de arranque corre
 * después del `reset()` de useSalePos y no se pisa la venta restaurada.
 */
export function useSaleTabs({ enabled, openForProforma, startNew }: Options) {
  const router = useRouter()
  const userId = useAuthStore((state) => state.session?.user.id ?? null)
  const hydrated = useSaleTabsStore((state) => state.hydrated && state.userId === userId)
  // true mientras el modal "Tienes N ventas sin terminar" espera respuesta.
  const noticeOpenRef = useRef(false)

  // Arranque: lee lo guardado del usuario y lo pone en pantalla.
  //  1) descarta las pestañas abandonadas (más de 7 días sin cambios)
  //  2) las ventas de otro día pasan a fecha de hoy
  //  3) restaura y, si quedaron ventas sin terminar, pregunta qué hacer (modal, 1 vez por sesión)
  useEffect(() => {
    if (!enabled || !userId) return

    const saved = SaleTabsStorage.get(userId)
    const notExpired = saved ? dropExpiredTabs(saved) : null
    const refreshed = notExpired?.data ? refreshOldIssueDates(notExpired.data) : null

    // Ventas con datos (cliente, productos u observación) → se listan en el modal.
    const pendingSales = (refreshed?.data.tabs ?? [])
      .filter((tab) => hasDraftContent(tab.draft))
      .map((tab) => ({ title: getTabTitle(tab.draft), itemsCount: tab.draft.lines.length }))

    // Si se viene a convertir una proforma, lo que ya haya cargado en pantalla (o lo que cargue
    // en un momento) debe ir a una pestaña NUEVA, sin pisar a los clientes en cola.
    const incoming = openForProforma ? useSalePosStore.getState().getDraft() : null

    const store = useSaleTabsStore.getState()
    store.hydrate(userId, refreshed?.data ?? null)

    // ¿Primera vez que entra en esta sesión del navegador? Se marca aunque no haya pendientes:
    // las ventas que deje a medias DURANTE la sesión ya las conoce (las ve en las pestañas).
    const firstVisit = !SaleTabsNoticeStorage.wasSeen(userId)
    SaleTabsNoticeStorage.markSeen(userId)

    if (incoming) {
      // Convertir proforma: ya se sabe qué quiere hacer, no se pregunta.
      store.openNewTab(incoming, { ignoreLimit: true })
    } else if (noticeOpenRef.current) {
      // El modal ya está abierto esperando respuesta (en desarrollo React corre este efecto dos
      // veces): no se hace nada más, la elección del usuario decide.
    } else if (firstVisit && pendingSales.length > 0) {
      noticeOpenRef.current = true
      void confirmPendingSales(pendingSales).then((choice) => {
        noticeOpenRef.current = false
        const tabsStore = useSaleTabsStore.getState()
        if (choice === 'new') tabsStore.openBlankTab()
        if (choice === 'discard') tabsStore.discardAll()
        // 'continue': se queda todo como se restauró.
      })
    } else if (startNew) {
      // Viene del botón "Nueva venta" (y ya vio el aviso): directo a una pestaña en blanco.
      store.openBlankTab()
    }

    // Se quita `?new=1` de la URL: si refresca (F5) no debe volver a saltar a una pestaña vacía.
    if (startNew) router.replace('/sales/create')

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

  return {
    hydrated,
    openNewTab,
    selectTabByIndex,
    closeTab,
  }
}
