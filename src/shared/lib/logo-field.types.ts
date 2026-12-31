export interface LogoFieldHandle {
  getPendingFile: () => File | null
  wasRemoved: () => boolean
  /** Olvida el archivo elegido (o el aviso de "quitado"): llamar después de guardar. */
  clearPending: () => void
}
