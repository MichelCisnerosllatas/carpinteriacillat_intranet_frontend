'use client'

import { Check, Loader2, RotateCw, X, XCircle } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { LocalImageEntry } from './use-local-images-upload'

interface LocalImageTileProps {
  entry: LocalImageEntry
  /** true = ya subida y marcada para agregar (cuenta en el botón «Agregar»). */
  selected: boolean
  /** Marca / desmarca una imagen ya subida. */
  onToggle: () => void
  onRemove: () => void
  onRetry: () => void
  disabled?: boolean
}

/** Miniatura de un archivo de la pestaña «Local», con su estado de subida. */
export function LocalImageTile({ entry, selected, onToggle, onRemove, onRetry, disabled }: LocalImageTileProps) {
  const { status, error, invalid, preview, file } = entry
  const isDone = status === 'done'

  return (
    <div
      role={isDone ? 'button' : undefined}
      tabIndex={isDone ? 0 : undefined}
      onClick={isDone ? onToggle : undefined}
      onKeyDown={isDone ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle() } } : undefined}
      title={isDone ? (selected ? 'Clic para no agregarla' : 'Clic para agregarla') : file.name}
      className={cn(
        'group relative aspect-square overflow-hidden rounded-xl ring-1',
        status === 'pending' && 'ring-border',
        status === 'uploading' && 'ring-primary',
        isDone && 'cursor-pointer',
        isDone && (selected ? 'ring-2 ring-primary' : 'ring-border opacity-60'),
        status === 'error' && 'ring-destructive',
      )}
    >
      <img src={preview} alt={file.name} className="h-full w-full object-cover" />

      {status === 'uploading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
          <Loader2 className="size-5 animate-spin text-white" />
        </div>
      )}
      {isDone && selected && (
        <div className="absolute inset-0 flex items-center justify-center bg-primary/25">
          <span className="flex size-5 items-center justify-center rounded-full bg-primary shadow">
            <Check className="size-3 text-primary-foreground" />
          </span>
        </div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-destructive/60 p-1 text-center">
          <XCircle className="size-4 text-white" />
          {error && <p className="line-clamp-2 text-[9px] leading-tight text-white">{error}</p>}
          {!invalid && !disabled && (
            <button type="button" onClick={onRetry} className="flex items-center gap-0.5 rounded bg-black/40 px-1.5 py-0.5 text-[9px] font-medium text-white hover:bg-black/60">
              <RotateCw className="size-2.5" />Reintentar
            </button>
          )}
        </div>
      )}

      {/* Quitar: solo antes de subir o si falló. Una ya subida se desmarca con un clic. */}
      {(status === 'pending' || status === 'error') && !disabled && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Quitar ${file.name}`}
          className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity hover:bg-red-500 group-hover:opacity-100 pointer-coarse:size-7 pointer-coarse:opacity-100"
        >
          <X className="size-3" />
        </button>
      )}
    </div>
  )
}
