// Lo que comparten "enviar varias" y "anular varias" ventas en SUNAT.
import { baseSwal } from '@/shared/lib/swal'
import { isReceipt } from '../../data/billing'
import type { Sale } from '../../data/schema'

/** Ventas que no se pudieron procesar, todas por el mismo motivo. */
export type SalesFailure = { sales: Sale[]; reason: string }

export const NO_ANSWER = 'No hubo respuesta. Antes de repetir, revisa en el listado cómo quedó.'

/** Con muchas ventas, solo se escriben los primeros números. */
const MAX_CODES = 5

/** "2 boletas y 1 factura" */
export const contarVentas = (sales: Sale[]): string => {
  const boletas = sales.filter(isReceipt).length
  const facturas = sales.length - boletas
  return [
    boletas > 0 && (boletas === 1 ? '1 boleta' : `${boletas} boletas`),
    facturas > 0 && (facturas === 1 ? '1 factura' : `${facturas} facturas`),
  ]
    .filter(Boolean)
    .join(' y ')
}

/** "B001-1, F001-2 y 4 más" */
export const nombrarVentas = (sales: Sale[]): string => {
  const rest = sales.length - MAX_CODES
  const codes = sales.slice(0, MAX_CODES).map((sale) => sale.code)
  return codes.join(', ') + (rest > 0 ? ` y ${rest} más` : '')
}

/** Resumen final: lo que salió bien (`doneText`) y, en una línea por motivo, lo que no. */
export async function mostrarProblemas(options: {
  title: string
  /** Vacío si no salió bien ninguna. */
  doneText: string
  failures: SalesFailure[]
}): Promise<void> {
  const problems = options.failures.map(
    ({ sales, reason }) => `• ${nombrarVentas(sales)}: ${reason}`
  )

  await baseSwal({
    icon: options.doneText ? 'warning' : 'error',
    title: options.title,
    text: [options.doneText, ...problems].filter(Boolean).join('\n'),
    customClass: { htmlContainer: 'text-muted-foreground text-sm whitespace-pre-line' },
  })
}
