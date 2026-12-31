'use client'

import { FolderOpen, Lock, MoreVertical, MoveRight, Pencil, Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { useCan } from '@/features/auth/hooks/usePermission'
import { canModify, canWriteInside } from '../lib/server-storage'

export type FolderActions = {
  onNavigate: () => void
  onRename:   () => void
  onMove:     () => void
  onDelete:   () => void
}

interface FolderActionsMenuProps extends FolderActions {
  path:             string
  open:             boolean
  onOpenChange:     (open: boolean) => void
  triggerClassName?: string
}

/** Opciones de una carpeta (⋮ o clic derecho): las mismas en las tarjetas y en el árbol. */
export function FolderActionsMenu({
  path, open, onOpenChange, triggerClassName, onNavigate, onRename, onMove, onDelete,
}: FolderActionsMenuProps) {
  // Permisos del explorador (ver ROLES_Y_PERMISOS.md): mover/renombrar = update, eliminar = delete
  const modifiable = canModify(path)
  const canUpdate  = useCan('storage_folders.update') && modifiable
  const canDelete  = useCan('storage_folders.delete') && modifiable

  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" aria-label="Más acciones" title="Más acciones" className={cn('rounded-lg', triggerClassName)}>
          <MoreVertical className="size-3.5 pointer-coarse:size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-36 [&_[data-slot=dropdown-menu-item]]:pointer-coarse:py-2.5"
        onContextMenu={(e) => { e.preventDefault(); e.stopPropagation() }}
      >
        <DropdownMenuItem onClick={onNavigate}>
          <FolderOpen className="size-3.5 mr-2" />Abrir
        </DropdownMenuItem>
        {!canWriteInside(path) && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center text-xs font-normal text-muted-foreground">
              <Lock className="size-3 mr-2" />Solo lectura
            </DropdownMenuLabel>
          </>
        )}
        {canUpdate && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onRename}>
              <Pencil className="size-3.5 mr-2" />Renombrar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onMove}>
              <MoveRight className="size-3.5 mr-2" />Mover
            </DropdownMenuItem>
          </>
        )}
        {canDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={onDelete}>
              <Trash2 className="size-3.5 mr-2" />Eliminar
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
