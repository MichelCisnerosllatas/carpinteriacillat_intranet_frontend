'use client'

import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { useRouter } from 'next/navigation'
import NProgress from 'nprogress'
import { Eye, Pencil, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { swalConfirmAction, swalDeleteConfirm } from '@/shared/lib/swal'
import { toastSuccess } from '@/shared/lib/toast'
import { useCan } from '@/features/auth/hooks/usePermission'
import { useVideoListStore } from '../../stores/useVideoListStore'
import { useVideoDeleteStore } from '../../stores/useVideoDeleteStore'
import type { Video } from '../../data/schema'

/** Menú «…» de una tarjeta del banco de videos. */
export function VideoCardActions({ video }: { video: Video }) {
  const router = useRouter()
  const { setCurrentItem } = useVideoListStore()
  const { toggleState, deleteItem } = useVideoDeleteStore()
  // Cada acción se muestra solo si tiene su permiso (ver ROLES_Y_PERMISOS.md)
  const canView = useCan('videos.view')
  const canEdit = useCan('videos.update')
  const canState = useCan('videos.state')
  const canDelete = useCan('videos.delete')

  const isActive = video.stateValue === 1

  const go = (path: string) => {
    setCurrentItem(video)
    NProgress.start()
    router.push(path)
  }

  const handleToggleState = async () => {
    const newState = isActive ? 0 : 1
    await swalConfirmAction({
      title: newState === 1 ? '¿Activar este video?' : '¿Desactivar este video?',
      text: newState === 1 ? video.name : `${video.name} — dejará de mostrarse en la web.`,
      confirmText: 'Sí, continuar',
      cancelText: 'Cancelar',
      loading: { title: newState === 1 ? 'Activando...' : 'Desactivando...' },
      action: async ({ close, showError }) => {
        const ok = await toggleState(video.id, newState)
        if (ok) { toastSuccess(newState === 1 ? 'Video activado' : 'Video desactivado', video.name); close() }
        else showError(useVideoDeleteStore.getState().error ?? 'No se pudo cambiar el estado.')
      },
    })
  }

  const handleDelete = async () => {
    await swalDeleteConfirm(
      `¿Eliminar "${video.name}"?`,
      video.source === 'file'
        ? 'También se borra el archivo del servidor. Esta acción no se puede deshacer.'
        : 'Se quita del banco (el video original en YouTube/Vimeo/Drive no se toca).',
      async ({ close, showError }) => {
        const ok = await deleteItem(video.id)
        if (ok) { toastSuccess('Video eliminado', video.name); close() }
        // 409 = en uso: el mensaje del backend dice en cuántos trabajos
        else showError(useVideoDeleteStore.getState().error ?? 'No se pudo eliminar el video.')
      },
      { title: 'Eliminando...' },
    )
  }

  if (!canView && !canEdit && !canState && !canDelete) return null

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="icon" className="size-7 bg-background/90 shadow-sm" aria-label="Más acciones" title="Más acciones">
          <DotsHorizontalIcon className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {canView && (
          <DropdownMenuItem onClick={() => go(`/videos/${video.id}`)}>
            Ver detalle <DropdownMenuShortcut><Eye size={16} /></DropdownMenuShortcut>
          </DropdownMenuItem>
        )}
        {canEdit && (
          <DropdownMenuItem onClick={() => go(`/videos/edit/${video.id}`)}>
            Editar <DropdownMenuShortcut><Pencil size={16} /></DropdownMenuShortcut>
          </DropdownMenuItem>
        )}
        {canState && (
          <>
            {(canView || canEdit) && <DropdownMenuSeparator />}
            <DropdownMenuItem onClick={() => void handleToggleState()}>
              {isActive
                ? <>Desactivar <DropdownMenuShortcut><ToggleLeft size={16} /></DropdownMenuShortcut></>
                : <>Activar <DropdownMenuShortcut><ToggleRight size={16} /></DropdownMenuShortcut></>}
            </DropdownMenuItem>
          </>
        )}
        {canDelete && (
          <>
            {(canView || canEdit || canState) && <DropdownMenuSeparator />}
            <DropdownMenuItem onClick={() => void handleDelete()} className="text-red-500!">
              Eliminar <DropdownMenuShortcut><Trash2 size={16} /></DropdownMenuShortcut>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
