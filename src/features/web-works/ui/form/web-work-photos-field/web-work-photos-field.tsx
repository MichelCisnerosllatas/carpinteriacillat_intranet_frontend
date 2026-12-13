'use client'

// Fotos de galería del trabajo: agregar varias (diálogo Local / Galería), arrastrar para ordenar,
// pie de foto, visible/oculta y quitar. La PRIMERA foto visible es la portada del trabajo.
// El arreglo vive en el formulario padre (useFieldArray de `images`); el orden del arreglo = orden en
// la web. El diálogo «Agregar fotos» lo monta el padre FUERA del <form> (ver web-work-form.tsx).

import {
  DndContext, closestCenter, PointerSensor, TouchSensor, KeyboardSensor,
  useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable'
import { useWatch, type UseFieldArrayReturn } from 'react-hook-form'
import { ImageOff, ImagePlus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { getCoverPhotoIndex } from '../../../lib/web-work-cover'
import type { WebWorkFormValues } from '../web-work-form.schema'
import { SortablePhotoCard } from './sortable-photo-card'

type PhotosArray = UseFieldArrayReturn<WebWorkFormValues, 'images', 'key'>

interface WebWorkPhotosFieldProps {
  photos: PhotosArray
  /** Abre el diálogo «Agregar fotos» (vive fuera del <form>). */
  onAddClick: () => void
  disabled?: boolean
}

export function WebWorkPhotosField({ photos, onAddClick, disabled }: WebWorkPhotosFieldProps) {
  const { fields, move, remove } = photos
  // Se observa la lista completa: la portada cambia al reordenar o al ocultar una foto
  const images = useWatch<WebWorkFormValues, 'images'>({ name: 'images' }) ?? []
  const coverIndex = getCoverPhotoIndex(images)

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
        <ImagePlus className="mr-1 size-4" />Agregar fotos
      </Button>

      {fields.length === 0 ? (
        <div className="flex min-h-[90px] flex-col items-center justify-center gap-1 rounded-md border border-dashed text-center text-xs text-muted-foreground">
          <ImageOff className="size-5" />
          Todavía no hay fotos. Súbelas desde tu equipo o elígelas del banco de imágenes.
        </div>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            Arrastra las fotos para cambiar el orden. La <span className="font-medium text-foreground">primera foto visible es la portada</span>.
          </p>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={fields.map((f) => f.key)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
                {fields.map((field, index) => (
                  <SortablePhotoCard
                    key={field.key}
                    sortableId={field.key}
                    index={index}
                    isCover={index === coverIndex}
                    onRemove={() => remove(index)}
                    disabled={disabled}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </>
      )}
    </div>
  )
}
