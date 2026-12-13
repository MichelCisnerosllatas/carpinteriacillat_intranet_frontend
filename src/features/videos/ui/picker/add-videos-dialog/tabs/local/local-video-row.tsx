'use client'

import { CheckCircle2, FileVideo, Loader2, RotateCw, X, XCircle } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Checkbox } from '@/shared/ui/checkbox'
import { formatBytes } from '@/features/images/lib/image-url'
import type { LocalVideoEntry } from './use-local-videos-upload'

interface LocalVideoRowProps {
  entry: LocalVideoEntry
  /** true = ya subido y marcado para agregar. */
  selected: boolean
  onToggle: () => void
  onRemove: () => void
  onRetry: () => void
  onCancel: () => void
  /** Hay una subida en curso (de este u otro video). */
  busy: boolean
}

/** Fila de un archivo de la pestaña «Local» de videos: nombre, peso, progreso y acciones. */
export function LocalVideoRow({ entry, selected, onToggle, onRemove, onRetry, onCancel, busy }: LocalVideoRowProps) {
  const { file, status, progress, error, invalid } = entry
  const isDone = status === 'done'
  const failed = status === 'error' || status === 'canceled'

  return (
    <div className={cn('flex flex-col gap-1.5 rounded-lg border p-2.5', failed && 'border-destructive/50 bg-destructive/5', isDone && selected && 'border-primary')}>
      <div className="flex items-center gap-2">
        {isDone ? (
          <Checkbox checked={selected} onCheckedChange={onToggle} aria-label={`Agregar ${file.name}`} />
        ) : (
          <FileVideo className="size-4 shrink-0 text-muted-foreground" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium" title={file.name}>{file.name}</p>
          <p className="text-[11px] text-muted-foreground">
            {formatBytes(file.size)}
            {status === 'pending' && ' · en cola'}
            {status === 'uploading' && (progress >= 100 ? ' · procesando en el servidor...' : ` · subiendo ${progress}%`)}
            {isDone && (selected ? ' · subido, se agregará' : ' · subido, no se agregará')}
          </p>
        </div>

        {status === 'uploading' && (
          <>
            <Loader2 className="size-4 animate-spin text-primary" />
            {progress < 100 && (
              <Button type="button" variant="ghost" size="icon" className="size-7" onClick={onCancel} title="Cancelar esta subida" aria-label="Cancelar esta subida">
                <X className="size-4" />
              </Button>
            )}
          </>
        )}
        {isDone && <CheckCircle2 className="size-4 text-emerald-500" />}
        {failed && !invalid && !busy && (
          <Button type="button" variant="ghost" size="icon" className="size-7" onClick={onRetry} title="Reintentar" aria-label="Reintentar">
            <RotateCw className="size-4" />
          </Button>
        )}
        {(status === 'pending' || failed) && !busy && (
          <Button type="button" variant="ghost" size="icon" className="size-7" onClick={onRemove} title="Quitar" aria-label={`Quitar ${file.name}`}>
            <X className="size-4" />
          </Button>
        )}
      </div>

      {status === 'uploading' && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
      )}
      {failed && error && (
        <p className="flex items-start gap-1 text-[11px] text-destructive"><XCircle className="mt-px size-3 shrink-0" />{error}</p>
      )}
    </div>
  )
}
