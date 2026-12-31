// Cuotas de una factura al crédito. Las usan "Realizar venta" y la nota de crédito con motivo 13.
import { formatMoney, round2 } from './sale-pos/calculate'

/** Una fila del editor de cuotas. */
export type Installment = {
  /** Id local, solo para React. */
  key: string
  amount: number
  /** Fecha de vencimiento "Y-m-d". */
  dueDate: string
}

/** Así viajan al backend y así vuelven. */
export type InstallmentDto = { amount: number; due_date: string }

/** SUNAT admite hasta 999 cuotas. */
export const MAX_INSTALLMENTS = 999

/** Días entre una cuota y la siguiente (se puede cambiar cada fecha a mano). */
const DAYS_BETWEEN = 30

/** "2026-12-30" + 30 días → "2027-01-29". */
function addDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

export const createInstallment = (amount: number, dueDate: string): Installment => ({
  key: crypto.randomUUID(),
  amount,
  dueDate,
})

/** Total de las cuotas. */
export const sumInstallments = (installments: Installment[]): number =>
  round2(installments.reduce((sum, installment) => sum + installment.amount, 0))

/** Agrega una cuota con lo que falta repartir, 30 días después de la última. */
export function addInstallment(
  installments: Installment[],
  total: number,
  issueDate: string
): Installment[] {
  const lastDate = installments.at(-1)?.dueDate || issueDate
  const missing = Math.max(round2(total - sumInstallments(installments)), 0)
  return [...installments, createInstallment(missing, addDays(lastDate, DAYS_BETWEEN))]
}

/** Reparte el total en partes iguales. Los céntimos que sobran van en la última cuota. */
export function splitEqually(installments: Installment[], total: number): Installment[] {
  const part = Math.floor((total / installments.length) * 100) / 100
  const last = installments.length - 1
  return installments.map((installment, i) => ({
    ...installment,
    amount: i === last ? round2(total - part * last) : part,
  }))
}

/** true = las cuotas son partes iguales de `total` (nadie cambió un monto a mano). */
export const isEqualSplit = (installments: Installment[], total: number): boolean =>
  splitEqually(installments, total).every((item, i) => item.amount === installments[i].amount)

/** Crea `count` cuotas iguales: la primera vence `days` días después de la emisión, y así las demás. */
export function generateInstallments(
  count: number,
  days: number,
  total: number,
  issueDate: string
): Installment[] {
  const installments = Array.from({ length: count }, (_, i) =>
    createInstallment(0, addDays(issueDate, days * (i + 1)))
  )
  return splitEqually(installments, total)
}

/** Primer problema de las cuotas, o null si están bien. El backend revisa lo mismo. */
export function validateInstallments({
  installments,
  total,
  issueDate,
  currency,
  exact,
}: {
  installments: Installment[]
  total: number
  /** Las cuotas vencen después de esta fecha. */
  issueDate: string
  currency: string
  /** true = deben sumar justo el total. false = no pueden pasarlo. */
  exact: boolean
}): string | null {
  if (installments.length === 0) return 'Agrega al menos una cuota.'

  for (const [i, installment] of installments.entries()) {
    if (installment.amount <= 0) return `Escribe el monto de la cuota ${i + 1}.`
    if (!installment.dueDate) return `Elige la fecha de la cuota ${i + 1}.`
    if (installment.dueDate <= issueDate) {
      return `La cuota ${i + 1} debe vencer después de la fecha de emisión.`
    }
  }

  const sum = sumInstallments(installments)
  if (exact && sum !== round2(total)) {
    return `Las cuotas suman ${formatMoney(sum, currency)} y deben sumar ${formatMoney(total, currency)}.`
  }
  if (sum > round2(total))
    return `Las cuotas no pueden sumar más de ${formatMoney(total, currency)}.`
  return null
}

export type InstallmentStatus = {
  state: 'paid' | 'partial' | 'pending' | 'overdue'
  /** Lo que falta pagar de esta cuota. */
  missing: number
}

/**
 * Estado de cada cuota según el saldo de la venta (no se guarda: si se registra o elimina un pago,
 * cambia solo). Los pagos cubren primero la cuota más antigua. El adelanto no cuenta, porque las
 * cuotas se hicieron solo por lo que faltaba pagar.
 */
export function getInstallmentStatuses(
  installments: Pick<Installment, 'amount' | 'dueDate'>[],
  balance: number,
  today: string
): InstallmentStatus[] {
  const total = installments.reduce((sum, installment) => sum + installment.amount, 0)
  let paid = Math.max(round2(total - balance), 0)

  return installments.map(({ amount, dueDate }) => {
    const covered = Math.min(paid, amount)
    paid = round2(paid - covered)
    const missing = round2(amount - covered)

    if (missing <= 0) return { state: 'paid', missing: 0 }
    if (dueDate < today) return { state: 'overdue', missing }
    return { state: covered > 0 ? 'partial' : 'pending', missing }
  })
}

export const installmentsToDto = (installments: Installment[]): InstallmentDto[] =>
  installments.map(({ amount, dueDate }) => ({ amount: round2(amount), due_date: dueDate }))

export const installmentsFromDto = (installments: InstallmentDto[] | undefined): Installment[] =>
  (installments ?? []).map((item) => createInstallment(Number(item.amount), item.due_date))
