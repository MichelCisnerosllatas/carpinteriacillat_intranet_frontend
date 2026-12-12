'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Controller, useFormContext } from 'react-hook-form'
import { GripVertical, Play, TriangleAlert, X } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { VisibilityToggle } from '@/shared/ui/visibility-toggle'
import { VideoThumbnail } from '@/features/videos/ui/player/video-thumbnail'
import { VideoSourceBadge } from '@/features/videos/ui/player/video-source-badge'
import type { WebWorkFormValues } from '../web-work-form.schema'

interface SortableVideoCardProps {
  sortableId: string
  index: number
  onPreview: () => void
  onRemove: () => void
  disabled?: boolean
}

/** Un video del trabajo: miniatura, proveedor, pie, visible/oculto, quitar y asa para ordenar. */
export function SortableVideoCard({ sortableId, index, onPreview, onRemove, disabled }: SortableVideoCardProps) {
  const { control, register, watch } = useFormContext<WebWorkFormValues>()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: sortableId })
  const v = watch(`videos.${index}`)

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'flex flex-col gap-2 rounded-lg border bg-card p-2 shadow-sm',
        isDragging && 'z-50 opacity-75 shadow-md',
        !v.visible && 'opacity-70',
      )}
    >
      <div className="relative aspect-video overflow-hidden rounded-md bg-muted">
        <button type="button" onClick={onPreview} className="group block h-full w-full" title="Ver video" aria-label={`Ver video: ${v.name}`}>
          <VideoThumbnail
            video={{ source: v.source, externalId: v.external_id, url: v.url, patch: v.patch, posterUrl: v.poster_url }}
            alt={v.name}
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-9 items-center justify-center rounded-full bg-black/60 text-white transition-transform group-hover:scale-110">
              <Play className="ml-0.5 size-4 fill-current" />
            </span>
          </span>
        </button>
        {/* Asa para arrastrar */}
        <div
          {...attributes}
          {...listeners}
          title="Arrastra para ordenar"
          className="absolute left-1 top-1 flex size-7 cursor-grab touch-none items-center justify-center rounded bg-black/60 text-white active:cursor-grabbing"
        >
          <GripVertical className="size-4" />
        </div>
        <Button type="button" size="icon" variant="secondary" className="absolute right-1 top-1 size-7" onClick={onRemove} disabled={disabled} title="Quitar video" aria-label="Quitar video">
          <X className="size-4" />
        </Button>
        <span className="pointer-events-none absolute bottom-1 left-1 rounded bg-black/70 px-1.5 text-[11px] font-medium text-white">{index + 1}</span>
        <VideoSourceBadge source={v.source} className="pointer-events-none absolute bottom-1 right-1 bg-background/90" />
      </div>

      <span className="line-clamp-1 text-xs font-medium" title={v.name}>{v.name}</span>
      {!v.video_active && (
        <span className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-300">
          <TriangleAlert className="size-3" />Inactivo en el banco: no se verá en la web.
        </span>
      )}

      <Input placeholder="Pie del video (opcional)" maxLength={150} className="h-8 text-xs" disabled={disabled} {...register(`videos.${index}.webworkvideo_caption`)} />

      <Controller
        control={control}
        name={`videos.${index}.visible`}
        render={({ field }) => <VisibilityToggle checked={field.value} onCheckedChange={field.onChange} disabled={disabled} />}
      />
    </div>
  )
}
