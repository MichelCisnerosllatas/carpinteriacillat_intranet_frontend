'use client'

// «Agregar imágenes»: diálogo con dos pestañas y selección múltiple.
//   Local   → sube varias imágenes del equipo al banco (una petición por archivo) y las deja marcadas
//   Galería → marca varias imágenes que ya están en el banco
// Un solo botón «Agregar (N)» devuelve todas las marcadas, en el orden en que se marcaron.
//
// Estructura: HEADER fijo (título, pestañas y controles de la pestaña) · BODY (único scroll) ·
// FOOTER fijo (paginación / avisos + Cancelar / Agregar). Por eso el estado de cada pestaña vive aquí.
// Se renderiza FUERA del <form> que lo usa: nada de aquí debe disparar su submit.

import { useState } from 'react'
import { HardDriveUpload, Images, Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { useCan } from '@/features/auth/hooks/usePermission'
import type { ImageApiItem } from '../../../model/imageget.dto'
import { useLocalImagesUpload } from './tabs/local/use-local-images-upload'
import { LocalImagesToolbar } from './tabs/local/local-images-toolbar'
import { LocalImagesTab } from './tabs/local/local-images-tab'
import { useGalleryImages } from './tabs/gallery/use-gallery-images'
import { GalleryImagesToolbar } from './tabs/gallery/gallery-images-toolbar'
import { GalleryImagesTab } from './tabs/gallery/gallery-images-tab'
import { GalleryImagesPagination } from './tabs/gallery/gallery-images-pagination'

type TabKey = 'local' | 'gallery'

interface AddImagesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Imágenes marcadas (subidas + del banco), sin las que ya estaban en `existingIds`. */
  onConfirm: (items: ImageApiItem[]) => void
  /** id_image que ya están en la lista de destino. */
  existingIds: number[]
  title?: string
  description?: string
  /**
   * Permisos con los que se puede SUBIR (POST /image). Por defecto solo `images.create`; quien
   * abre el diálogo desde otro módulo agrega los suyos (ej. web_works.create|update).
   */
  uploadPermissions?: string[]
}

export function AddImagesDialog({
  open,
  onOpenChange,
  onConfirm,
  existingIds,
  title = 'Agregar imágenes',
  description = 'Sube imágenes desde tu equipo o elige varias del banco.',
  uploadPermissions = ['images.create'],
}: AddImagesDialogProps) {
  const canUpload = useCan(uploadPermissions)
  const upload = useLocalImagesUpload()
  const gallery = useGalleryImages(open)
  const [tab, setTab] = useState<TabKey>(canUpload ? 'local' : 'gallery')
  const [selected, setSelected] = useState<Map<number, ImageApiItem>>(new Map())

  /** Al cerrar se deja todo limpio para la próxima vez que se abra. */
  const resetState = () => {
    setSelected(new Map())
    setTab(canUpload ? 'local' : 'gallery')
    upload.clear()
    gallery.reset()
  }

  const toggle = (item: ImageApiItem) =>
    setSelected((prev) => {
      const next = new Map(prev)
      if (next.has(item.id_image)) next.delete(item.id_image)
      else next.set(item.id_image, item)
      return next
    })

  const markUploaded = (items: ImageApiItem[]) => {
    setSelected((prev) => {
      const next = new Map(prev)
      for (const item of items) next.set(item.id_image, item)
      return next
    })
    // Las recién subidas aparecen también en «Galería»
    gallery.refresh()
  }

  const toAdd = Array.from(selected.values()).filter((i) => !existingIds.includes(i.id_image))
  const selectedIds = new Set(selected.keys())

  const handleOpenChange = (value: boolean) => {
    if (upload.isUploading) return
    if (!value) resetState()
    onOpenChange(value)
  }

  const handleConfirm = () => {
    if (toAdd.length === 0) return
    onConfirm(toAdd)
    resetState()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[92vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <Tabs value={tab} onValueChange={(v) => setTab(v as TabKey)} className="flex min-h-0 flex-1 flex-col gap-0">
          {/* ── HEADER ── */}
          <div className="flex shrink-0 flex-col gap-3 border-b px-6 pb-4 pt-6">
            <DialogHeader className="pr-6">
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            {canUpload && (
              <TabsList className="grid h-auto w-full grid-cols-2">
                <TabsTrigger value="local" className="gap-1.5"><HardDriveUpload className="size-4" />Local</TabsTrigger>
                <TabsTrigger value="gallery" disabled={upload.isUploading} className="gap-1.5"><Images className="size-4" />Galería</TabsTrigger>
              </TabsList>
            )}
            {tab === 'local' && canUpload
              ? <LocalImagesToolbar upload={upload} onUploaded={markUploaded} />
              : <GalleryImagesToolbar gallery={gallery} />}
          </div>

          {/* ── BODY (único scroll) ── */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
            {canUpload && (
              <TabsContent value="local" className="mt-0">
                <LocalImagesTab upload={upload} selectedIds={selectedIds} onToggle={toggle} />
              </TabsContent>
            )}
            <TabsContent value="gallery" className="mt-0">
              <GalleryImagesTab gallery={gallery} existingIds={existingIds} selectedIds={selectedIds} onToggle={toggle} />
            </TabsContent>
          </div>
        </Tabs>

        {/* ── FOOTER ── */}
        <div className="flex shrink-0 flex-col gap-2 border-t px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-7 text-xs text-muted-foreground">
            {tab === 'gallery'
              ? gallery.lastPage > 1 && <GalleryImagesPagination gallery={gallery} />
              : upload.pendingCount > 0 && (
                <span className="text-amber-600 dark:text-amber-400">{upload.pendingCount} sin subir: presiona «Subir» para poder agregarlas.</span>
              )}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={upload.isUploading}>Cancelar</Button>
            <Button type="button" onClick={handleConfirm} disabled={toAdd.length === 0 || upload.isUploading}>
              <Plus className="mr-1 size-4" />Agregar{toAdd.length > 0 ? ` (${toAdd.length})` : ''}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
