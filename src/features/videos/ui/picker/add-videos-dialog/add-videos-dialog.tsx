'use client'

// «Agregar videos»: diálogo con pestañas y selección múltiple.
//   Local   → sube varios archivos del equipo al banco (uno tras otro, con progreso) y los deja marcados
//   Galería → marca varios videos que ya están en el banco
//   Link    → pega links (YouTube, Vimeo...), se crean en el banco y quedan marcados
// Un solo botón «Agregar (N)» devuelve todos los marcados, en el orden en que se marcaron.
//
// Estructura: HEADER fijo (título, pestañas y controles de la pestaña) · BODY (único scroll) ·
// FOOTER fijo (paginación / avisos + Cancelar / Agregar).
// Se renderiza FUERA del <form> que lo usa: nada de aquí debe disparar su submit.

import { useState } from 'react'
import { HardDriveUpload, Library, Link2, Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { useCan } from '@/features/auth/hooks/usePermission'
import type { VideoApiItem } from '../../../model/videoget.dto'
import { useLocalVideosUpload } from './tabs/local/use-local-videos-upload'
import { LocalVideosToolbar } from './tabs/local/local-videos-toolbar'
import { LocalVideosTab } from './tabs/local/local-videos-tab'
import { GalleryVideosToolbar } from './tabs/gallery/gallery-videos-toolbar'
import { GalleryVideosTab } from './tabs/gallery/gallery-videos-tab'
import { GalleryVideosPagination } from './tabs/gallery/gallery-videos-pagination'
import { LinkVideoTab } from './tabs/link/link-video-tab'

type TabKey = 'local' | 'gallery' | 'link'

interface AddVideosDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Videos marcados (subidos + del banco + links), sin los que ya estaban en `existingIds`. */
  onConfirm: (items: VideoApiItem[]) => void
  /** id_video que ya están en la lista de destino. */
  existingIds: number[]
  title?: string
  description?: string
  /**
   * Permisos con los que se puede CREAR videos (POST /video: subir o link). Por defecto solo
   * `videos.create`; quien abre el diálogo desde otro módulo agrega los suyos.
   */
  createPermissions?: string[]
}

export function AddVideosDialog({
  open,
  onOpenChange,
  onConfirm,
  existingIds,
  title = 'Agregar videos',
  description = 'Sube videos desde tu equipo, elige varios del banco o pega links.',
  createPermissions = ['videos.create'],
}: AddVideosDialogProps) {
  const canCreate = useCan(createPermissions)
  const upload = useLocalVideosUpload()
  const [tab, setTab] = useState<TabKey>(canCreate ? 'local' : 'gallery')
  const [selected, setSelected] = useState<Map<number, VideoApiItem>>(new Map())

  /** Al cerrar se deja todo limpio para la próxima vez que se abra. */
  const resetState = () => {
    setSelected(new Map())
    setTab(canCreate ? 'local' : 'gallery')
    upload.clear()
  }

  const toggle = (item: VideoApiItem) =>
    setSelected((prev) => {
      const next = new Map(prev)
      if (next.has(item.id_video)) next.delete(item.id_video)
      else next.set(item.id_video, item)
      return next
    })

  const mark = (items: VideoApiItem[]) =>
    setSelected((prev) => {
      const next = new Map(prev)
      for (const item of items) next.set(item.id_video, item)
      return next
    })

  const toAdd = Array.from(selected.values()).filter((v) => !existingIds.includes(v.id_video))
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
        <Tabs value={tab} onValueChange={(v) => { if (!upload.isUploading) setTab(v as TabKey) }} className="flex min-h-0 flex-1 flex-col gap-0">
          {/* ── HEADER ── */}
          <div className="flex shrink-0 flex-col gap-3 border-b px-6 pb-4 pt-6">
            <DialogHeader className="pr-6">
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            {canCreate && (
              <TabsList className="grid h-auto w-full grid-cols-3">
                <TabsTrigger value="local" className="gap-1.5"><HardDriveUpload className="size-4" />Local</TabsTrigger>
                <TabsTrigger value="gallery" disabled={upload.isUploading} className="gap-1.5"><Library className="size-4" />Galería</TabsTrigger>
                <TabsTrigger value="link" disabled={upload.isUploading} className="gap-1.5"><Link2 className="size-4" />Link</TabsTrigger>
              </TabsList>
            )}
            {tab === 'local' && canCreate && <LocalVideosToolbar upload={upload} onUploaded={mark} />}
            {tab === 'gallery' && <GalleryVideosToolbar />}
          </div>

          {/* ── BODY (único scroll) ── */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
            {canCreate && (
              <TabsContent value="local" className="mt-0">
                <LocalVideosTab upload={upload} selectedIds={selectedIds} onToggle={toggle} />
              </TabsContent>
            )}
            <TabsContent value="gallery" className="mt-0">
              <GalleryVideosTab existingIds={existingIds} selectedIds={selectedIds} onToggle={toggle} />
            </TabsContent>
            {canCreate && (
              <TabsContent value="link" className="mt-0">
                <LinkVideoTab onCreated={(item) => mark([item])} />
              </TabsContent>
            )}
          </div>
        </Tabs>

        {/* ── FOOTER ── */}
        <div className="flex shrink-0 flex-col gap-2 border-t px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-7 text-xs text-muted-foreground">
            {tab === 'gallery' && <GalleryVideosPagination />}
            {tab === 'local' && upload.pendingCount > 0 && !upload.isUploading && (
              <span className="text-amber-600 dark:text-amber-400">{upload.pendingCount} sin subir: presiona «Subir» para poder agregarlos.</span>
            )}
            {tab === 'local' && upload.isUploading && <span>No cierres esta ventana hasta que terminen de subir.</span>}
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
