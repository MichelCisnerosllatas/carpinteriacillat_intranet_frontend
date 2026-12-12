'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { FileVideo, Upload, X, XCircle } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { formatBytes } from '@/features/images/lib/image-url'
import { getEffectiveVideoMaxMb, getVideoAccept, validateVideoFile, type VideoFileLimits } from '../../lib/validate-video-file'

interface VideoFileFieldProps {
  file: File | null
  /** Solo se llama con archivos que pasaron la validación (o null al quitarlo). */
  onFileChange: (file: File | null) => void
  limits: VideoFileLimits
  disabled?: boolean
}

/** Elegir un video del equipo: arrastrar o clic, valida tipo y tamaño antes de enviar, vista previa local. */
export function VideoFileField({ file, onFileChange, limits, disabled }: VideoFileFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Vista previa local del archivo elegido (se libera al cambiarlo o desmontar)
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])

  const pick = (f: File | undefined | null) => {
    if (!f) return
    const message = validateVideoFile(f, limits)
    setError(message)
    if (!message) onFileChange(f)
  }

  const maxMb = getEffectiveVideoMaxMb(limits)
  const typesLabel = limits.allowedTypes.map((t) => t.toUpperCase()).join(', ')

  return (
    <div className="flex flex-col gap-2">
      {!file ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !disabled) inputRef.current?.click() }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); if (!disabled) pick(e.dataTransfer.files[0]) }}
          className={cn(
            'flex cursor-pointer select-none flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-all',
            dragOver ? 'scale-[0.99] border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/30',
            disabled && 'pointer-events-none opacity-50',
          )}
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-muted"><Upload className="size-5 text-muted-foreground" /></span>
          <span className="text-sm font-medium">Arrastra el video aquí o haz clic para elegirlo</span>
          <span className="text-xs text-muted-foreground">Máximo {maxMb} MB · {typesLabel}</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-lg border p-2">
          <div className="flex items-center gap-2">
            <FileVideo className="size-5 shrink-0 text-muted-foreground" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium" title={file.name}>{file.name}</span>
              <span className="text-xs text-muted-foreground">{formatBytes(file.size)}{file.type ? ` · ${file.type}` : ''}</span>
            </div>
            <button
              type="button"
              onClick={() => { setError(null); onFileChange(null) }}
              disabled={disabled}
              className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              title="Quitar archivo"
              aria-label="Quitar archivo"
            >
              <X className="size-4" />
            </button>
          </div>
          {previewUrl && (
            <video src={previewUrl} controls preload="metadata" playsInline className="aspect-video w-full max-w-xl rounded-md bg-black object-contain" />
          )}
        </div>
      )}

      {error && <p className="flex items-start gap-1.5 text-xs text-destructive"><XCircle className="mt-px size-3.5 shrink-0" />{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept={getVideoAccept(limits.allowedTypes)}
        className="hidden"
        onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }}
      />
    </div>
  )
}
