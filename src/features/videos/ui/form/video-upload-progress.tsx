'use client'

import { Loader2, X } from 'lucide-react'
import { Button } from '@/shared/ui/button'

interface VideoUploadProgressProps {
  /** 0..100 */
  progress: number
  onCancel?: () => void
}

/** Barra de progreso de la subida de un video (onUploadProgress de axios). */
export function VideoUploadProgress({ progress, onCancel }: VideoUploadProgressProps) {
  const done = progress >= 100
  return (
    <div className="flex flex-col gap-1.5 rounded-md border p-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1.5 font-medium">
          <Loader2 className="size-3.5 animate-spin" />
          {done ? 'Procesando en el servidor...' : `Subiendo video... ${progress}%`}
        </span>
        {onCancel && !done && (
          <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={onCancel}>
            <X className="mr-1 size-3.5" />Cancelar subida
          </Button>
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${progress}%` }} />
      </div>
      <p className="text-[11px] text-muted-foreground">No cierres esta pestaña hasta que termine.</p>
    </div>
  )
}
