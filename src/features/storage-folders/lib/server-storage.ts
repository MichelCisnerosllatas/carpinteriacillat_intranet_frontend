/**
 * Rutas de "Carpetas y archivos" (API storage/server). La raíz tiene tres carpetas fijas:
 * publicos, privados y facturacion (solo lectura). El backend aplica las mismas reglas; aquí
 * solo sirven para no mostrar acciones que serían rechazadas.
 */
export const SERVER_FOLDERS_API = '/v1/intranet/storage/server/folders'
export const BILLING_SECTION = 'facturacion'

/** ¿Se puede crear, subir o soltar algo DENTRO de esta carpeta? */
export function canWriteInside(path: string | null): boolean {
  return path !== null && path.split('/')[0] !== BILLING_SECTION
}

/** ¿Se puede renombrar, mover o eliminar este elemento? Las tres carpetas fijas no. */
export function canModify(path: string): boolean {
  return path.includes('/') && canWriteInside(path)
}

/** ¿`path` es `folder` o está dentro de ella? ("a/bc" no está dentro de "a/b"). */
export function isSameOrInside(path: string | null, folder: string): boolean {
  return path !== null && (path === folder || path.startsWith(folder + '/'))
}
