// src/features/sales/hooks/useSaleBillingActions.ts
'use client'

import { useRouter } from 'next/navigation'
import { useCan } from '@/features/auth/hooks/usePermission'
import { swalConfirm } from '@/shared/lib/swal'
import { newNoteUrl, type NoteCode } from '../data/note'
import type { Sale } from '../data/schema'
import { ejecutarEnSunat } from '../lib/billing'
import { salesService } from '../services/sales.service'
import { mapSaleFromApi } from '../stores/useSaleListStore'
import { useBillingActions } from './useBillingActions'

/**
 * Acciones de SUNAT de una venta: enviar, corregir, anular, consultar y crear notas. Las usan el
 * menú "..." de los listados y el recuadro SUNAT del detalle.
 *
 * `onDone` se llama al terminar (bien o mal) para volver a cargar los datos de esa pantalla.
 */
export function useSaleBillingActions(sale: Sale, onDone: () => void) {
  const router = useRouter()
  const canEditSale = useCan('sales.update')

  const actions = useBillingActions<Sale>({
    doc: sale,
    issueDate: sale.issueDate,
    clientName: sale.clientBusinessName,
    requests: {
      send: async () => mapSaleFromApi((await salesService.sendBilling(sale.id)).data),
      void: async (reason) =>
        mapSaleFromApi((await salesService.voidBilling(sale.id, reason)).data),
      check: async () => mapSaleFromApi((await salesService.checkBilling(sale.id)).data),
      recoverFiles: () => salesService.recoverFiles(sale.id),
    },
    onDone,
  })

  const corregir = async () => {
    const updated = await ejecutarEnSunat({
      title: `¿Corregir ${sale.code}?`,
      text:
        'La venta volverá a "Guardada" para que puedas editarla. ' +
        'Si SUNAT rechazó el número, tendrá uno nuevo. Después, emítela otra vez.',
      confirmText: 'Sí, corregir',
      loadingTitle: 'Preparando la venta...',
      request: async () => mapSaleFromApi((await salesService.correctBilling(sale.id)).data),
      onDone,
    })
    if (!updated || !canEditSale) return

    const goToEdit = await swalConfirm({
      title: `Lista para corregir: ${updated.code}`,
      text: '¿Quieres editarla ahora?',
      icon: 'success',
      confirmText: 'Editar ahora',
      cancelText: 'Después',
    })
    if (goToEdit) router.push(`/sales/edit/${updated.id}`)
  }

  /** Abre el formulario de la nota con esta venta ya cargada. */
  const crearNota = (code: NoteCode) => router.push(newNoteUrl(code, sale.id))

  return { ...actions, corregir, crearNota }
}
