'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import { swalSuccess } from '@/shared/lib/swal'
import { isTooOldForSunat } from '../data/billing'
import type { Sale } from '../data/schema'
import { ejecutarEnSunat } from '../lib/billing'
import { contarVentas, mostrarProblemas, type SalesFailure } from '../lib/billing/many-sales'
import { enviarVentas, separarVentas } from '../lib/billing/send-many'
import { refreshSaleLists } from '../stores/refresh-sale-lists'

/** Lo que el usuario debe saber antes de aceptar. */
const armarPregunta = (toSend: Sale[], skipped: SalesFailure[]): string => {
  const drafts = toSend.filter((sale) => sale.status === 'GUARDADA').length
  const unpaid = toSend.filter((sale) => sale.balance > 0).length
  const old = toSend.filter(
    (sale) => sale.billing.status === 'no_enviado' && isTooOldForSunat(sale.issueDate)
  ).length
  const omitted = skipped.flatMap((failure) => failure.sales).length

  return [
    `Se enviarán ${contarVentas(toSend)}, de una en una.`,
    drafts > 0 && `Guardadas: ${drafts}. Primero se emitirán y ya no se podrán editar.`,
    unpaid > 0 &&
      `Con saldo pendiente: ${unpaid}. Solo se envían si son al crédito o si Configuración de Ventas lo permite.`,
    old > 0 && `Con más de 3 días: ${old}. SUNAT las recibirá con la fecha de hoy.`,
    omitted > 0 && `Se omitirán: ${omitted}. Al final verás el motivo.`,
  ]
    .filter(Boolean)
    .join(' ')
}

type Options = {
  /** Deja marcadas en la tabla solo estas ventas. */
  onSelect: (sales: Sale[]) => void
}

/** Enviar varias ventas a SUNAT: pregunta, las envía una por una y muestra el resultado. */
export function useSendMany({ onSelect }: Options) {
  const canEmit = useCan('sales.state')

  const enviarVarias = async (sales: Sale[]) => {
    const { toSend, skipped } = separarVentas(sales, canEmit)
    if (toSend.length === 0) {
      await mostrarProblemas({
        title: 'Ninguna se puede enviar a SUNAT',
        doneText: '',
        failures: skipped,
      })
      return
    }

    const result = await ejecutarEnSunat({
      title: '¿Enviar a SUNAT?',
      text: armarPregunta(toSend, skipped),
      confirmText: toSend.length === 1 ? 'Sí, enviar' : `Sí, enviar las ${toSend.length}`,
      loadingTitle: 'Enviando a SUNAT...',
      request: async (update) => {
        const result = await enviarVentas(toSend, (step) =>
          update({ text: `${step}. No cierres la página.` })
        )
        // "Cargando" sigue hasta tener al día "Ventas" y "Ventas facturadas".
        await refreshSaleLists(result.accepted.length > 0 ? 'aceptado' : undefined)
        return result
      },
    })
    if (!result) return

    // Las que fallaron quedan marcadas para volver a intentar.
    onSelect(result.failures.flatMap((failure) => failure.sales))

    const { accepted } = result
    const failures = [...result.failures, ...skipped]
    const doneText =
      accepted.length > 0
        ? `SUNAT aceptó ${contarVentas(accepted)}: revisa "Ventas facturadas".`
        : ''

    if (failures.length === 0) await swalSuccess('Enviadas a SUNAT', doneText)
    else {
      await mostrarProblemas({
        title: doneText ? 'Algunas ventas no se enviaron' : 'SUNAT no aceptó ninguna venta',
        doneText,
        failures,
      })
    }
  }

  return { enviarVarias }
}
