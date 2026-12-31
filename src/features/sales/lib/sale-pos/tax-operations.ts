// Nombres con los que SUNAT muestra los montos en una factura o boleta.

/** Código SUNAT de afectación del IGV: 10 = gravada, 20 = exonerada, 30 = inafecta. */
export type IgvAffectation = '10' | '20' | '30'

const OPERATIONS: { code: IgvAffectation; label: string }[] = [
  { code: '10', label: 'Op. Gravada' },
  { code: '20', label: 'Op. Exonerada' },
  { code: '30', label: 'Op. Inafecta' },
]

/** Las ventas antiguas no guardaron su código: se deduce de si gravaban IGV. */
export const getAffectation = (saved: string | null | undefined, taxed: boolean): IgvAffectation =>
  OPERATIONS.find((o) => o.code === saved)?.code ?? (taxed ? '10' : '20')

/** Toda la venta tiene la misma afectación: su subtotal va en una sola operación, el resto en 0. */
export const getOperations = (affectation: IgvAffectation, subtotal: number) =>
  OPERATIONS.map(({ code, label }) => ({ label, amount: code === affectation ? subtotal : 0 }))
