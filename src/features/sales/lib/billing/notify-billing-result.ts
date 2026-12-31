import { toastError, toastSuccess, toastWarning } from '@/shared/lib/toast'
import type { Sale } from '../../data/schema'

/**
 * Avisa qué respondió SUNAT después de emitir. Si la venta no se intentó enviar (envío automático
 * apagado o usuario sin permiso de facturar) no muestra nada.
 */
export function notifyBillingResult(sale: Pick<Sale, 'code' | 'billing'>): void {
  const { status, tone, label, message } = sale.billing
  if (status === 'no_enviado' && !message) return

  const title = `SUNAT · ${sale.code}: ${label}`
  if (tone === 'success') toastSuccess(title, message ?? undefined)
  else if (tone === 'danger') toastError(title, message ?? undefined)
  else toastWarning(title, message ?? undefined)
}
