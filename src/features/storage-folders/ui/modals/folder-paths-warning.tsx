import { AlertTriangle } from 'lucide-react'

export const FOLDER_PATHS_WARNING =
  'Las rutas guardadas en la base de datos no se actualizan: si el sistema o la web usan archivos de aquí, dejarán de verse.'

export function FolderPathsWarning() {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 px-3 py-2.5 text-xs text-amber-700 dark:text-amber-400">
      <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
      <span>{FOLDER_PATHS_WARNING}</span>
    </div>
  )
}
