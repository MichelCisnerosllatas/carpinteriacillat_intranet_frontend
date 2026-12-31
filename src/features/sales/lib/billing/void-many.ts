import { getApiErrorMessage } from '@/shared/lib/api-errors'
import { isReceipt, VOIDED_STATUSES } from '../../data/billing'
import type { Sale } from '../../data/schema'
import { salesService } from '../../services/sales.service'
import { mapSaleFromApi } from '../../stores/useSaleListStore'
import { NO_ANSWER, type SalesFailure } from './many-sales'

export type VoidManyResult = {
  /** SUNAT las recibió: están anuladas o en proceso. */
  sent: Sale[]
  failures: SalesFailure[]
}

/** Las boletas van juntas, en una sola petición (servicio masivo). */
async function anularBoletas(boletas: Sale[], reason: string): Promise<VoidManyResult> {
  try {
    const result = await salesService.voidBatch(
      boletas.map((boleta) => boleta.id),
      reason
    )
    // El backend responde con los números de las boletas.
    const findByCode = (codes: string[]) => boletas.filter(({ code }) => codes.includes(code))

    return {
      sent: findByCode(result.sent),
      failures: [
        { sales: findByCode(result.not_sent), reason: 'No se llegó a enviar. Anúlala otra vez.' },
        { sales: findByCode(result.rejected), reason: 'SUNAT no aceptó anularla: sigue vigente.' },
      ].filter(({ sales }) => sales.length > 0),
    }
  } catch (error) {
    return {
      sent: [],
      failures: [{ sales: boletas, reason: getApiErrorMessage(error, NO_ANSWER) }],
    }
  }
}

/** Una factura va sola, en su propia petición (servicio individual). */
async function anularFactura(factura: Sale, reason: string): Promise<VoidManyResult> {
  try {
    const { data } = await salesService.voidBilling(factura.id, reason)
    const { billing } = mapSaleFromApi(data)
    if (VOIDED_STATUSES.includes(billing.status)) return { sent: [factura], failures: [] }

    const message = billing.message ?? 'SUNAT no aceptó anularla: sigue vigente.'
    return { sent: [], failures: [{ sales: [factura], reason: message }] }
  } catch (error) {
    return {
      sent: [],
      failures: [{ sales: [factura], reason: getApiErrorMessage(error, NO_ANSWER) }],
    }
  }
}

/**
 * Anula varias ventas en SUNAT. Separa sola las boletas (van juntas) de las facturas (van una por
 * una). Si algo falla, sigue con lo demás: al final dice cuáles se enviaron y cuáles no.
 */
export async function anularVentas(
  sales: Sale[],
  reason: string,
  /** Avisa por dónde va, ej. "Factura 2 de 5". */
  onProgress: (step: string) => void
): Promise<VoidManyResult> {
  const boletas = sales.filter(isReceipt)
  const facturas = sales.filter((sale) => !isReceipt(sale))
  const results: VoidManyResult[] = []

  // PASO 1: las boletas, todas juntas
  if (boletas.length > 0) {
    onProgress(boletas.length === 1 ? 'Boleta 1 de 1' : `${boletas.length} boletas juntas`)
    results.push(await anularBoletas(boletas, reason))
  }

  // PASO 2: las facturas, una por una
  for (const [index, factura] of facturas.entries()) {
    onProgress(`Factura ${index + 1} de ${facturas.length}`)
    results.push(await anularFactura(factura, reason))
  }

  // PASO 3: juntar todos los resultados en uno
  return {
    sent: results.flatMap((result) => result.sent),
    failures: results.flatMap((result) => result.failures),
  }
}
