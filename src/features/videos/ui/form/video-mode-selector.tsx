'use client'

import { Link2, Upload } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

export type VideoCreateMode = 'link' | 'file'

const OPTIONS: Array<{ value: VideoCreateMode; title: string; description: string; icon: React.ElementType }> = [
  { value: 'link', title: 'Pegar un link', description: 'YouTube, Vimeo, Google Drive o un enlace directo a .mp4 / .webm', icon: Link2 },
  { value: 'file', title: 'Subir desde mi equipo', description: 'El archivo se guarda en el servidor de la empresa', icon: Upload },
]

interface VideoModeSelectorProps {
  value: VideoCreateMode
  onChange: (mode: VideoCreateMode) => void
  disabled?: boolean
}

/** Selector grande «Pegar un link» | «Subir desde mi equipo». */
export function VideoModeSelector({ value, onChange, disabled }: VideoModeSelectorProps) {
  return (
    <div role="radiogroup" aria-label="¿De dónde viene el video?" className="grid gap-3 sm:grid-cols-2">
      {OPTIONS.map((opt) => {
        const active = value === opt.value
        const Icon = opt.icon
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={cn(
              'flex items-start gap-3 rounded-lg border-2 p-3 text-left transition-colors disabled:opacity-50',
              active ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40 hover:bg-muted/40',
            )}
          >
            <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-md', active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
              <Icon className="size-4" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">{opt.title}</span>
              <span className="text-xs text-muted-foreground">{opt.description}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
