// src/features/sales/lib/sale-pos/document-rules.ts

/** Código SUNAT de la factura. */
export const INVOICE_CODE = '01'

/** Dígitos del DNI y del RUC (Perú). */
export const DNI_LENGTH = 8
export const RUC_LENGTH = 11

/** Deja solo los números (si pegan "20-123 456", queda "20123456") y corta en 11. */
export function cleanDocumentInput(value: string): string {
  return value.replace(/\D/g, '').slice(0, RUC_LENGTH)
}

/**
 * ¿El N° de documento sirve para este comprobante? Devuelve el mensaje de error o null si está bien.
 *  - Factura: solo RUC (11 dígitos).
 *  - Boleta:  DNI (8) o RUC (11).
 */
export function validateClientDocument(document: string, isInvoice: boolean): string | null {
  if (!document) return 'Escribe el DNI o RUC del cliente.'
  if (!/^\d+$/.test(document)) return 'Solo se permiten números.'

  if (isInvoice) {
    return document.length === RUC_LENGTH
      ? null
      : `La factura requiere RUC de ${RUC_LENGTH} dígitos.`
  }

  return document.length === DNI_LENGTH || document.length === RUC_LENGTH
    ? null
    : `Ingresa un DNI (${DNI_LENGTH} dígitos) o RUC (${RUC_LENGTH} dígitos).`
}

/**
 * SUNAT: una factura solo se emite a un cliente con RUC. Devuelve el error o null si está bien.
 * La usan "Realizar venta" y "Cambiar estado" de la lista, para que la regla sea una sola.
 */
export function validateInvoiceClient(
  client: { document: string | null } | null
): string | null {
  if (!client) return 'La factura requiere un cliente.'
  const document = client.document?.trim() ?? ''
  if (!document) {
    return 'El cliente no tiene RUC registrado. Complétalo en Clientes o elige otro cliente.'
  }
  return /^\d+$/.test(document) && document.length === RUC_LENGTH
    ? null
    : `La factura requiere un cliente con RUC (${RUC_LENGTH} dígitos).`
}

/** "DNI", "RUC" o null según la cantidad de dígitos (para mostrarlo al lado del número). */
export function getDocumentKind(document: string | null | undefined): 'DNI' | 'RUC' | null {
  if (!document) return null
  if (document.length === DNI_LENGTH) return 'DNI'
  if (document.length === RUC_LENGTH) return 'RUC'
  return null
}
