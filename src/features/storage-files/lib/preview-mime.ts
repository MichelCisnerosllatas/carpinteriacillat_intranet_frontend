import { getFileType, type StorageFile } from '../data/schema'

/**
 * Tipo con el que se abre un archivo sin link directo (privado o de facturación), o null si se
 * debe descargar. Se abre como blob en el dominio de la intranet: nunca como HTML o SVG, que
 * podrían ejecutar código con la sesión del usuario.
 */
export function getPreviewMime(file: StorageFile): string | null {
  const ext = file.extension.toLowerCase()
  if (['xml', 'txt', 'csv', 'md', 'json'].includes(ext)) return 'text/plain;charset=utf-8'
  if (ext === 'pdf') return 'application/pdf'
  if (ext === 'svg') return null

  const type = getFileType(ext)
  const isMedia = type === 'image' || type === 'video' || type === 'audio'
  return isMedia && file.mime_type.startsWith(`${type}/`) ? file.mime_type : null
}
