// src/features/sales/hooks/useConfirmClientInTabs.ts
'use client'

import { baseSwal } from '@/shared/lib/swal'
import { useSaleTabsStore } from '../stores/useSaleTabsStore'

type ClientToCheck = { id: number; name: string }

/**
 * Antes de elegir un cliente en la venta: ¿ya tiene una venta abierta en OTRA pestaña?
 *
 *   ⚠ Juan Pérez ya tiene una venta abierta
 *     En otra pestaña con 3 productos.
 *     [Usar aquí igual]  [Ir a esa pestaña]
 *
 * Devuelve una función: `await confirmClient(cliente)` →
 *   true  = elegirlo aquí (no estaba en otra pestaña, o eligió "Usar aquí igual")
 *   false = NO elegirlo (eligió "Ir a esa pestaña" —ya se cambió de pestaña— o cerró el aviso)
 *
 * `enabled` false (editar una venta guardada, sin pestañas): siempre true, no pregunta.
 */
export function useConfirmClientInTabs(enabled: boolean) {
  return async (client: ClientToCheck): Promise<boolean> => {
    if (!enabled) return true

    const otherTab = useSaleTabsStore.getState().findOtherTabWithClient(client.id)
    if (!otherTab) return true

    const count = otherTab.draft.lines.length
    const detail =
      count === 0
        ? 'En otra pestaña, todavía sin productos.'
        : `En otra pestaña con ${count} ${count === 1 ? 'producto' : 'productos'}.`

    // Mismo color neutro que el botón "Cancelar" del resto de modales.
    const neutral = getComputedStyle(document.documentElement)
      .getPropertyValue('--muted-foreground')
      .trim()

    const result = await baseSwal({
      icon: 'warning',
      title: `${client.name} ya tiene una venta abierta`,
      text: detail,
      confirmButtonText: 'Ir a esa pestaña',
      showDenyButton: true,
      denyButtonText: 'Usar aquí igual',
      denyButtonColor: neutral,
      reverseButtons: true,
      customClass: { denyButton: 'rounded-md px-4 py-2 text-sm font-medium' },
    })

    if (result.isConfirmed) {
      useSaleTabsStore.getState().switchTab(otherTab.id)
      return false
    }
    // isDenied = "Usar aquí igual". Cerrar con Esc o clic afuera = no hacer nada.
    return result.isDenied
  }
}
