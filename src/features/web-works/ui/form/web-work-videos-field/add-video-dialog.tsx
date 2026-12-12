'use client'

// «Agregar video» al trabajo, con las 3 opciones del contrato:
//   Pegar link | Subir desde mi equipo  → crean el video en el banco (POST /video) y lo agregan
//   Elegir del banco                     → agrega uno que ya existe
// Se renderiza FUERA del <form> del trabajo (ver web-work-form.tsx): nada de aquí debe disparar su submit.

import { useState } from 'react'
import { Library, Link2, Upload } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { useCan } from '@/features/auth/hooks/usePermission'
import { VideoQuickLinkForm } from '@/features/videos/ui/quick/video-quick-link-form'
import { VideoQuickUploadForm } from '@/features/videos/ui/quick/video-quick-upload-form'
import { VideoBankPicker } from '@/features/videos/ui/picker/video-bank-picker'
import type { VideoApiItem } from '@/features/videos/model/videoget.dto'

type TabKey = 'link' | 'file' | 'bank'

interface AddVideoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (item: VideoApiItem) => void
  /** id_video que ya están en el trabajo. */
  existingIds: number[]
}

export function AddVideoDialog({ open, onOpenChange, onAdd, existingIds }: AddVideoDialogProps) {
  // Crear videos en el banco necesita su permiso (ver ROLES_Y_PERMISOS.md); elegir del banco, no.
  // POST /video también se permite con web_works.create|update (para este diálogo); GET /video igual.
  const canCreate = useCan(['videos.create', 'web_works.create', 'web_works.update'])
  const [tab, setTab] = useState<TabKey>(canCreate ? 'link' : 'bank')
  const [busy, setBusy] = useState(false)

  const handleAdded = (item: VideoApiItem) => {
    onAdd(item)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!busy) onOpenChange(v) }}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Agregar video</DialogTitle>
          <DialogDescription>Pega un link, sube un archivo o elige uno que ya esté en el banco de videos.</DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => { if (!busy) setTab(v as TabKey) }}>
          <TabsList className="grid h-auto w-full grid-cols-3">
            <TabsTrigger value="link" disabled={!canCreate || busy} className="gap-1.5"><Link2 className="size-4" /><span className="hidden sm:inline">Pegar link</span><span className="sm:hidden">Link</span></TabsTrigger>
            <TabsTrigger value="file" disabled={!canCreate || busy} className="gap-1.5"><Upload className="size-4" /><span className="hidden sm:inline">Subir desde mi equipo</span><span className="sm:hidden">Subir</span></TabsTrigger>
            <TabsTrigger value="bank" disabled={busy} className="gap-1.5"><Library className="size-4" /><span className="hidden sm:inline">Elegir del banco</span><span className="sm:hidden">Banco</span></TabsTrigger>
          </TabsList>

          {!canCreate && (
            <p className="mt-2 text-xs text-muted-foreground">No tienes permiso para crear videos: solo puedes elegir uno del banco.</p>
          )}

          <TabsContent value="link" className="mt-4">
            {canCreate && <VideoQuickLinkForm onCreated={handleAdded} submitLabel="Agregar al trabajo" />}
          </TabsContent>
          <TabsContent value="file" className="mt-4">
            {canCreate && <VideoQuickUploadForm onCreated={handleAdded} onBusyChange={setBusy} submitLabel="Subir y agregar al trabajo" />}
          </TabsContent>
          <TabsContent value="bank" className="mt-4">
            <VideoBankPicker onPick={handleAdded} excludeIds={existingIds} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
