import type { TypeDocApiItem } from '../model/typedocget.dto'

/** Códigos de SUNAT para el documento del cliente. OJO: no es el id de la tabla type_docs. */
export const SUNAT_DOCUMENT_CODES = [
  { value: '6', label: 'RUC' },
  { value: '1', label: 'DNI' },
  { value: '4', label: 'Carné de extranjería' },
  { value: '7', label: 'Pasaporte' },
  { value: '0', label: 'Sin documento' },
] as const

/** ¿El número sirve para ese tipo? Devuelve el mensaje de error, o null si está bien. */
export function sunatDocumentError(code: string, number: string): string | null {
  switch (code) {
    case '6':
      return isValidRuc(number)
        ? null
        : 'El RUC no es válido: deben ser 11 dígitos y el último debe ser el correcto.'
    case '1':
      return /^\d{8}$/.test(number) ? null : 'El DNI debe tener 8 dígitos.'
    case '4':
    case '7':
      return /^[A-Z0-9]{1,12}$/.test(number)
        ? null
        : 'Hasta 12 letras o números, sin espacios ni guiones.'
    case '0':
      return /^(-|[A-Z0-9]{1,15})$/.test(number)
        ? null
        : 'Déjalo vacío, o usa hasta 15 letras o números.'
    default:
      return null
  }
}

/** Misma regla que el backend: inicio 10, 15, 16, 17 o 20 y último dígito correcto. */
function isValidRuc(ruc: string): boolean {
  if (!/^(10|15|16|17|20)\d{9}$/.test(ruc)) return false

  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]
  const sum = weights.reduce((total, weight, i) => total + weight * Number(ruc[i]), 0)
  return (11 - (sum % 11)) % 10 === Number(ruc[10])
}

/**
 * Revisa el documento de un cliente antes de guardarlo. Devuelve en qué campo está el error, o
 * null si está bien. El backend aplica las mismas reglas.
 *
 * Sin tipo elegido, el backend lo completa solo: 8 dígitos = DNI, 11 dígitos = RUC.
 */
export function checkClientDocument(
  typeDoc: TypeDocApiItem | null | undefined,
  documentNumber: string | undefined
): { field: 'id_typedoc' | 'document_number'; message: string } | null {
  const number = (documentNumber ?? '').trim().toUpperCase()

  if (!typeDoc) {
    if (number === '') return null
    const code = /^\d{8}$/.test(number) ? '1' : /^\d{11}$/.test(number) ? '6' : null
    if (!code) return { field: 'id_typedoc', message: 'Elige el tipo de documento del cliente.' }
    const message = sunatDocumentError(code, number)
    return message ? { field: 'document_number', message } : null
  }

  const code = typeDoc.typedoc_sunat_code
  if (!code) return null // Tipo de uso interno: SUNAT no pone reglas.

  if (number === '') {
    return code === '0'
      ? null
      : {
          field: 'document_number',
          message: 'Escribe el número de documento, o elige "Sin documento".',
        }
  }

  const message = sunatDocumentError(code, number)
  return message ? { field: 'document_number', message } : null
}
