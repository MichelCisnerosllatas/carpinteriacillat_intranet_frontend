'use client'

import { swalInput, swalSuccess } from '@/shared/lib/swal'
import type { Sale } from '../data/schema'
import { ejecutarEnSunat } from '../lib/billing'
import { contarVentas, mostrarProblemas, nombrarVentas } from '../lib/billing/many-sales'
import { anularVentas, type VoidManyResult } from '../lib/billing/void-many'
import { refreshVoidedLists } from '../stores/refresh-sale-lists'

/** Un solo resumen: cuántas se enviaron y, si hubo problemas, cuáles y por qué. */
const mostrarResultado = async ({ sent, failures }: VoidManyResult) => {
  const sentText =
    sent.length > 0
      ? `Se pidió la anulación de ${contarVentas(sent)}: revisa "Ventas anuladas".`
      : ''

  if (failures.length === 0) {
    await swalSuccess('Anulación enviada a SUNAT', `${sentText} SUNAT puede tardar unos minutos.`)
    return
  }

  await mostrarProblemas({
    title: sent.length > 0 ? 'Algunas ventas no se anularon' : 'No se anuló ninguna venta',
    doneText: sentText,
    failures,
  })
}

type Options = {
  /** Deja marcadas en la tabla solo estas ventas. */
  onSelect: (sales: Sale[]) => void
}

/** Anular varias boletas y facturas: pide el motivo, pregunta, las envía y muestra el resultado. */
export function useVoidMany({ onSelect }: Options) {
  const anularVarias = async (sales: Sale[]) => {
    const { value } = await swalInput({
      title: `Anular ${contarVentas(sales)} en SUNAT`,
      inputLabel: 'Motivo de la anulación (el mismo para todas)',
      inputPlaceholder: 'Ej.: error en el monto',
      confirmText: 'Continuar',
      minLength: 3,
      maxLength: 100,
    })
    const reason = value?.trim()
    if (!reason) return

    const result = await ejecutarEnSunat({
      title: '¿Pedir la anulación a SUNAT?',
      text: `${nombrarVentas(sales)} · Motivo: ${reason}. No se puede deshacer.`,
      confirmText: sales.length === 1 ? 'Sí, anular' : `Sí, anular las ${sales.length}`,
      loadingTitle: 'Enviando la anulación...',
      danger: true,
      request: async (update) => {
        const result = await anularVentas(sales, reason, (step) =>
          update({ text: `${step}. No cierres la página.` })
        )
        // "Cargando" sigue hasta tener al día los dos listados.
        await refreshVoidedLists()
        return result
      },
    })
    if (!result) return

    // Las que no se enviaron quedan marcadas para volver a intentar.
    onSelect(result.failures.flatMap((failure) => failure.sales))
    await mostrarResultado(result)
  }

  return { anularVarias }
}
