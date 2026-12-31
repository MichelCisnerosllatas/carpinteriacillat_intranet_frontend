'use client'

import { useEffect, useState } from 'react'
import { Menu, RefreshCw } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { useStorageFolderListStore } from '../stores/useStorageFolderListStore'
import { isTreeBusy, useStorageFolderTreeStore } from '../stores/useStorageFolderTreeStore'
import { useStorageFolderActionStore } from '../stores/useStorageFolderActionStore'
import { useStorageFileListStore } from '@/features/storage-files/stores/useStorageFileListStore'
import { useStorageFileActionStore } from '@/features/storage-files/stores/useStorageFileActionStore'
import { swalConfirm } from '@/shared/lib/swal'
import { isSameOrInside } from '../lib/server-storage'
import { toastSuccess, toastError } from '@/shared/lib/toast'
import { FolderTree } from './tree/folder-tree/folder-tree'
import { StorageExplorer } from './explorer/storage-explorer'
import { FolderNewModal } from './modals/folder-new-modal'
import { FolderRenameModal } from './modals/folder-rename-modal'
import { FolderMoveModal } from './modals/folder-move-modal'
import { FOLDER_PATHS_WARNING } from './modals/folder-paths-warning'
import { FolderDeleteDialog } from './modals/folder-delete-dialog'
import type { StorageFolder } from '../data/schema'

type DragPayload = { kind: 'file' | 'folder'; paths: string[]; encodeds: string[] }

export function StorageFoldersPage() {
  const { load: loadList, filters, navigate, isFetching: foldersFetching } = useStorageFolderListStore()
  const { tree, isFetching: treeLoading, hasLoaded: treeLoaded, isError: treeError, load: loadTree } =
    useStorageFolderTreeStore()
  const { load: loadFiles, isFetching: filesFetching } = useStorageFileListStore()
  // Con algo cargando se desactivan todos los botones de actualizar: no se repiten peticiones
  const treeBusy = useStorageFolderTreeStore(isTreeBusy)
  const isBusy   = treeBusy || foldersFetching || filesFetching
  const fileActionStore   = useStorageFileActionStore()
  const folderActionStore = useStorageFolderActionStore()

  const [newModalOpen, setNewModalOpen] = useState(false)
  const [renameFolder, setRenameFolder] = useState<StorageFolder | null>(null)
  const [moveFolder,   setMoveFolder]   = useState<StorageFolder | null>(null)
  const [deleteFolder, setDeleteFolder] = useState<StorageFolder | null>(null)
  const [treeSheetOpen, setTreeSheetOpen] = useState(false)

  const currentPath = filters.path ?? null

  useEffect(() => { void loadTree() }, [])

  const handleNavigate = (path: string | null) => {
    navigate(path)
    setTreeSheetOpen(false)
  }

  // Si se movió o eliminó la carpeta actual (o una que la contiene), se va a la nueva ubicación.
  // Los archivos se recargan solos al cambiar la ruta (ver StorageExplorer).
  const goTo = async (path: string | null) => {
    navigate(path)
    await loadTree('keep')
  }

  const handleRelocated = async (oldPath: string, newPath: string) => {
    if (currentPath !== null && isSameOrInside(currentPath, oldPath)) await goTo(newPath + currentPath.slice(oldPath.length))
    else await refreshAll()
  }

  const handleDeleted = (deletedPath: string, parentPath: string | null) => {
    void (isSameOrInside(currentPath, deletedPath) ? goTo(parentPath) : refreshAll())
  }

  // Full refresh: list, tree, and files — called after any mutation
  const refreshAll = async () => {
    await Promise.all([
      loadList({ page: 1, per_page: 100 }),
      loadTree('keep'),
      loadFiles({ page: 1 }),
    ])
  }

  // Botones de actualizar: traen lo recién creado, en el árbol y en la carpeta abierta
  const handleRefresh = () => {
    if (isBusy) return
    void Promise.all([loadList(), loadFiles(), loadTree('refresh')])
  }

  const treeHeader = (
    <div className="flex items-center justify-between gap-2 pl-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Árbol de carpetas
      </p>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-6 pointer-coarse:size-9"
        title="Actualizar carpetas"
        aria-label="Actualizar carpetas"
        disabled={isBusy}
        onClick={handleRefresh}
      >
        <RefreshCw className={cn('size-3.5', isBusy && 'animate-spin')} />
      </Button>
    </div>
  )

  // Called when items (files OR folders) are dropped onto a tree node
  const handleTreeItemDrop = async (targetPath: string | null, payload: DragPayload) => {
    const dest = targetPath ? targetPath.split('/').pop()! : 'raíz'

    if (payload.kind === 'file') {
      const items = payload.encodeds.map((enc) => ({ pathEncoded: enc, newFolder: targetPath ?? '' }))
      const { done, errors, lastError } = await fileActionStore.moveBulk(items)
      await refreshAll()
      if (errors === 0)
        toastSuccess('Archivos movidos', `${done} archivo${done !== 1 ? 's' : ''} movido${done !== 1 ? 's' : ''} a "${dest}".`)
      else
        toastError('Movimiento parcial', `${done} de ${payload.encodeds.length} movido${done !== 1 ? 's' : ''}, ${errors} con error. ${lastError ?? ''}`)
    } else {
      // Prevent moving a folder into itself or into a descendant
      if (targetPath && payload.paths.some((p) => isSameOrInside(targetPath, p))) {
        toastError('Movimiento no permitido', 'No puedes mover una carpeta dentro de sí misma.')
        return
      }
      const confirmed = await swalConfirm({ title: `¿Mover a "${dest}"?`, text: FOLDER_PATHS_WARNING, confirmText: 'Mover' })
      if (!confirmed) return

      const items = payload.encodeds.map((enc) => ({ path_encoded: enc, new_folder: targetPath ?? '' }))
      const { done, errors, lastError } = await folderActionStore.moveFoldersBulk(items)
      const movedCurrent = payload.paths.find((p) => isSameOrInside(currentPath, p))
      if (movedCurrent && errors === 0) await handleRelocated(movedCurrent, `${targetPath}/${movedCurrent.split('/').pop()}`)
      else await refreshAll()
      if (errors === 0)
        toastSuccess('Carpetas movidas', `${done} carpeta${done !== 1 ? 's' : ''} movida${done !== 1 ? 's' : ''} a "${dest}".`)
      else
        toastError('Error al mover carpeta', lastError ?? `${done} de ${payload.encodeds.length} movida${done !== 1 ? 's' : ''}, ${errors} con error.`)
    }
  }

  return (
    <div className="flex flex-col gap-0 h-full">
      {/* Mobile: tree trigger — el aside queda oculto en pantallas < md */}
      <div className="flex shrink-0 items-center gap-2 border-b p-3 md:hidden">
        <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setTreeSheetOpen(true)}>
          <Menu className="size-4" />
          {currentPath ? currentPath.split('/').pop() : 'Árbol de carpetas'}
        </Button>
      </div>

      {/* Body: tree sidebar + unified explorer */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left panel — Tree (desktop only) */}
        <aside className="hidden w-64 shrink-0 flex-col gap-2 overflow-y-auto border-r p-3 md:flex">
          {treeHeader}
          <FolderTree
            tree={tree}
            activePath={currentPath}
            isLoading={treeLoading && !treeLoaded}
            isError={treeError}
            onNavigate={handleNavigate}
            onItemDrop={(targetPath, payload) => void handleTreeItemDrop(targetPath, payload)}
            onRename={setRenameFolder}
            onMove={setMoveFolder}
            onDelete={setDeleteFolder}
          />
        </aside>

        {/* Mobile: tree Sheet (drawer) */}
        <Sheet open={treeSheetOpen} onOpenChange={setTreeSheetOpen}>
          <SheetContent side="left" className="w-72 overflow-y-auto p-4">
            <SheetHeader className="mb-1">
              <SheetTitle className="text-sm">Carpetas y archivos</SheetTitle>
            </SheetHeader>
            {treeHeader}
            <FolderTree
              tree={tree}
              activePath={currentPath}
              isLoading={treeLoading && !treeLoaded}
              isError={treeError}
              onNavigate={handleNavigate}
              onItemDrop={(targetPath, payload) => void handleTreeItemDrop(targetPath, payload)}
            onRename={setRenameFolder}
            onMove={setMoveFolder}
            onDelete={setDeleteFolder}
            />
          </SheetContent>
        </Sheet>

        {/* Right panel — Unified grid */}
        <main className="flex-1 min-w-0 overflow-y-auto p-3 sm:p-5">
          <StorageExplorer
            onNavigate={handleNavigate}
            onNewFolder={() => setNewModalOpen(true)}
            onRename={(f) => setRenameFolder(f)}
            onMove={(f) => setMoveFolder(f)}
            onDelete={(f) => setDeleteFolder(f)}
            onMutation={() => void loadTree('keep')}
            isBusy={isBusy}
            onRefresh={handleRefresh}
          />
        </main>
      </div>

      {/* Folder modals */}
      <FolderNewModal
        open={newModalOpen}
        parentPath={currentPath}
        onClose={() => setNewModalOpen(false)}
        onCreated={refreshAll}
      />
      <FolderRenameModal
        open={renameFolder !== null}
        folder={renameFolder}
        onClose={() => setRenameFolder(null)}
        onRenamed={(oldPath, newPath) => void handleRelocated(oldPath, newPath)}
      />
      <FolderMoveModal
        open={moveFolder !== null}
        folder={moveFolder}
        onClose={() => setMoveFolder(null)}
        onMoved={(oldPath, newPath) => void handleRelocated(oldPath, newPath)}
      />
      <FolderDeleteDialog
        open={deleteFolder !== null}
        folder={deleteFolder}
        onClose={() => setDeleteFolder(null)}
        onDeleted={handleDeleted}
      />
    </div>
  )
}
