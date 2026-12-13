'use client'

// Videos del trabajo: agregar varios (Local / Galería / Link), arrastrar para ordenar, pie, visible/oculto y
// quitar. El arreglo vive en el formulario padre (useFieldArray de `videos`); el orden = orden en la web.
// El diálogo «Agregar videos» (AddVideosDialog) lo monta el padre FUERA del <form> (ver web-work-form.tsx).

import { useState } from 'react'
import {
  DndContext, closestCenter, PointerSensor, TouchSensor, KeyboardSensor,
  useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable'
import { type UseFieldArrayReturn } from 'react-hook-form'
import { Film, Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { VideoRef } from '@/features/videos/data/schema'
import type { WebWorkFormValues } from '../web-work-form.schema'
import { SortableVideoCard } from './sortable-video-card'
import { VideoPreviewDialog } from './video-preview-dialog'

type VideosArray = UseFieldArrayReturn<WebWorkFormValues, 'videos', 'key'>

interface WebWorkVideosFieldProps {
  videos: VideosArray
  /** Abre el diálogo «Agregar videos» (vive fuera del <form>). */
  onAddClick: () => void
  disabled?: boolean
}

export function WebWorkVideosField({ videos, onAddClick, disabled }: WebWorkVideosFieldProps) {
  const { fields, move, remove } = videos
  const [preview, setPreview] = useState<{ name: string; ref: VideoRef } | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = fields.findIndex((f) => f.key === active.id)
    const to = fields.findIndex((f) => f.key === over.id)
    if (from >= 0 && to >= 0) move(from, to)
  }

  return (
    <div className="flex flex-col gap-3">
      <Button type="button" variant="outline" size="sm" className="w-fit" onClick={onAddClick} disabled={disabled}>
        <Plus className="mr-1 size-4" />Agregar videos
      </Button>

      {fields.length === 0 ? (
        <div className="flex min-h-[90px] flex-col items-center justify-center gap-1 rounded-md border border-dashed text-center text-xs text-muted-foreground">
          <Film className="size-5" />
          Todavía no hay videos. Súbelos desde tu equipo, elígelos del banco o pega un link.
        </div>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">Arrastra los videos para cambiar el orden en que se muestran.</p>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={fields.map((f) => f.key)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
                {fields.map((field, index) => (
                  <SortableVideoCard
                    key={field.key}
                    sortableId={field.key}
                    index={index}
                    onPreview={() => setPreview({
                      name: field.name,
                      ref: { source: field.source, externalId: field.external_id, url: field.url, patch: field.patch, posterUrl: field.poster_url },
                    })}
                    onRemove={() => remove(index)}
                    disabled={disabled}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </>
      )}

      <VideoPreviewDialog video={preview} onClose={() => setPreview(null)} />
    </div>
  )
}
