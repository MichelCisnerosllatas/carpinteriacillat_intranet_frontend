import { getApiErrorMessage } from '@/shared/lib/api-errors'
import { formatDatetime } from '@/shared/lib/utils'
import { ACCEPTED_STATUSES, isBillable } from '../../data/billing'
import type { Sale, SaleBilling } from '../../data/schema'
import { salesService } from '../../services/sales.service'
import { mapBillingFromApi } from '../../stores/useSaleListStore'
import { INVOICE_CODE, validateInvoiceClient } from '../sale-pos'
import { NO_ANSWER, type SalesFailure } from './many-sales'

export type SendManyResult = {
  accepted: Sale[]
  failures: SalesFailure[]
}

/** Por qué una venta marcada no se puede enviar. null = sí se envía. */
export function porQueNoSeEnvia(sale: Sale, canEmit: boolean): string | null {
  if (!isBillable(sale)) return 'No es boleta ni factura.'
  if (sale.status === 'ANULADA') return 'Está anulada.'
  if (sale.billing.status === 'rechazado') return 'SUNAT la rechazó: usa "Corregir".'

  if (sale.status === 'GUARDADA') {
    if (!canEmit) return 'Está guardada y no tienes permiso para emitirla.'
    // Se revisa antes de emitir: después ya no se podría editar.
    return sale.saleDocumentTypeCode === INVOICE_CODE
      ? validateInvoiceClient(sale.clientId ? { document: sale.clientDocument } : null)
      : null
  }

  return sale.billing.canSend ? null : 'Ya no se puede enviar.'
}

/** Separa las que se envían de las que se omiten (juntas las que tienen el mismo motivo). */
export function separarVentas(sales: Sale[], canEmit: boolean) {
  const toSend: Sale[] = []
  const skipped: SalesFailure[] = []

  for (const sale of sales) {
    const reason = porQueNoSeEnvia(sale, canEmit)
    const group = skipped.find((failure) => failure.reason === reason)

    if (reason === null) toSend.push(sale)
    else if (group) group.sales.push(sale)
    else skipped.push({ sales: [sale], reason })
  }

  // SUNAT las recibe en orden de numeración: B001-1, B001-2...
  toSend.sort((a, b) => a.code.localeCompare(b.code, 'es', { numeric: true }))
  return { toSend, skipped }
}

/** Una guardada pasa a "Emitida". Si el envío automático está activado, el backend ya la envía. */
async function emitir(sale: Sale): Promise<SaleBilling> {
  const { data } = await salesService.patch(sale.id, {
    status: 'EMITIDA',
    sale_updated_at: formatDatetime(),
  })
  return mapBillingFromApi(data.billing)
}

const enviar = async (sale: Sale): Promise<SaleBilling> =>
  mapBillingFromApi((await salesService.sendBilling(sale.id)).data.billing)

/** ¿Ya se intentó enviar? (aunque haya fallado: en ese caso hay un mensaje) */
const seIntento = (billing: SaleBilling): boolean =>
  billing.status !== 'no_enviado' || Boolean(billing.message)

/** Emite (si hace falta) y envía UNA venta. Devuelve por qué falló, o null si SUNAT la aceptó. */
async function emitirYEnviar(sale: Sale): Promise<string | null> {
  let wasEmitted = false

  try {
    let billing: SaleBilling | null = null

    if (sale.status === 'GUARDADA') {
      billing = await emitir(sale)
      wasEmitted = true
    }
    if (!billing || !seIntento(billing)) billing = await enviar(sale)

    if (ACCEPTED_STATUSES.includes(billing.status)) return null
    return `${billing.label}. ${billing.message ?? ''}`.trim()
  } catch (error) {
    const reason = getApiErrorMessage(error, NO_ANSWER)
    return wasEmitted ? `Se emitió, pero no se envió. ${reason}` : reason
  }
}

/** Envía varias ventas a SUNAT, una por una. Si una falla, sigue con las demás. */
export async function enviarVentas(
  sales: Sale[],
  /** Avisa por dónde va, ej. "Enviando 2 de 5: F001-8". */
  onProgress: (step: string) => void
): Promise<SendManyResult> {
  const result: SendManyResult = { accepted: [], failures: [] }

  for (const [index, sale] of sales.entries()) {
    onProgress(`Enviando ${index + 1} de ${sales.length}: ${sale.code}`)

    const reason = await emitirYEnviar(sale)
    if (reason === null) result.accepted.push(sale)
    else result.failures.push({ sales: [sale], reason })
  }

  return result
}
