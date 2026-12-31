import type { BillingDocument } from '../../data/billing'

const SECONDS_BETWEEN = 5
const MAX_SECONDS = 30

const wait = (seconds: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, seconds * 1000))

/**
 * SUNAT no anula al momento: después de pedirlo hay que volver a preguntar. Pregunta cada 5 segundos,
 * hasta 30. Devuelve la venta o nota como quedó; si SUNAT demora más, sigue el backend cada minuto.
 */
export async function waitVoidResult<T extends BillingDocument>(
  doc: T,
  check: () => Promise<T>
): Promise<T> {
  let current = doc
  const deadline = Date.now() + MAX_SECONDS * 1000

  while (current.billing.autoCheck && Date.now() < deadline) {
    await wait(SECONDS_BETWEEN)
    try {
      current = await check()
    } catch {
      // No hubo respuesta esta vez: la anulación ya está pedida, se vuelve a preguntar.
    }
  }

  return current
}
