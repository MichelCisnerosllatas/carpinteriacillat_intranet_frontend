'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Folder, FolderOpen, Loader2, Lock } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { useCan } from '@/features/auth/hooks/usePermission'
import { BILLING_SECTION, canModify, canWriteInside, isSameOrInside } from '../../../lib/server-storage'
import { useStorageFolderTreeStore } from '../../../stores/useStorageFolderTreeStore'
import type { StorageFolder, StorageFolderTreeNode } from '../../../data/schema'
import { FolderActionsMenu } from '../../folder-actions-menu'
import type { DragPayload } from './types'

// ── Tree node ─────────────────────────────────────────────────────────────────

export type FolderTreeHandlers = {
  onNavigate:  (path: string) => void
  onItemDrop?: (targetPath: string | null, payload: DragPayload) => void
  onRename:    (folder: StorageFolder) => void
  onMove:      (folder: StorageFolder) => void
  onDelete:    (folder: StorageFolder) => void
}

interface FolderTreeNodeProps extends FolderTreeHandlers {
  node:       StorageFolderTreeNode
  activePath: string | null
  level?:     number
}

const INDENT = 12

export function FolderTreeNode({ node, activePath, level = 0, ...handlers }: FolderTreeNodeProps) {
  const { onNavigate, onItemDrop, onRename, onMove, onDelete } = handlers
  const containsActive = isSameOrInside(activePath, node.path)

  const [expanded,   setExpanded]   = useState(containsActive)
  const [lastActive, setLastActive] = useState(activePath)
  const [isDragOver, setIsDragOver] = useState(false)
  const [menuOpen,   setMenuOpen]   = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Al navegar se abre la ruta hasta la carpeta actual; luego el usuario puede cerrarla con la flecha
  if (activePath !== lastActive) {
    setLastActive(activePath)
    if (containsActive) setExpanded(true)
  }

  // Arrastrar una carpeta la mueve: solo con permiso de editar (ver ROLES_Y_PERMISOS.md)
  const canUpdate = useCan('storage_folders.update') && canModify(node.path)

  // Subcarpetas que no vinieron en el árbol: se piden al abrir (ver useStorageFolderTreeStore)
  const lazyChildren = useStorageFolderTreeStore((s) => s.childrenByPath[node.path])
  const lazyStatus   = useStorageFolderTreeStore((s) => s.childrenStatus[node.path])
  const loadChildren = useStorageFolderTreeStore((s) => s.loadChildren)
  const isPartial    = node.children.length === 0 && node.subdirectories_count > 0
  const children     = isPartial ? (lazyChildren ?? []) : node.children
  const hasChildren  = children.length > 0 || (isPartial && !lazyChildren)
  const mustLoad     = expanded && isPartial && !lazyChildren && !lazyStatus

  useEffect(() => {
    if (mustLoad) void loadChildren(node.path)
  }, [mustLoad, loadChildren, node.path])

  const isActive = activePath === node.path

  useEffect(() => {
    if (isActive) buttonRef.current?.scrollIntoView({ block: 'nearest' })
  }, [isActive])

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation()
    setExpanded((v) => !v)
  }

  // ── Drag source (this node is a folder being dragged) ────────────────────

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation()
    const payload: DragPayload = {
      kind:     'folder',
      paths:    [node.path],
      encodeds: [node.path_encoded],
    }
    e.dataTransfer.setData('application/json', JSON.stringify(payload))
    e.dataTransfer.effectAllowed = 'move'
  }

  // ── Drop target ──────────────────────────────────────────────────────────

  const handleDragOver = (e: React.DragEvent) => {
    if (!canWriteInside(node.path) || !e.dataTransfer.types.includes('application/json')) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
      setIsDragOver(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    const raw = e.dataTransfer.getData('application/json')
    if (!raw || !onItemDrop) return
    try {
      const payload: DragPayload = JSON.parse(raw)
      // Prevent dropping a folder onto itself
      if (payload.kind === 'folder' && payload.paths.includes(node.path)) return
      if (payload.encodeds?.length) onItemDrop(node.path, payload)
    } catch { /* ignore malformed */ }
  }

  return (
    <div>
      <div
        className="group relative"
        onContextMenu={(e) => { e.preventDefault(); setMenuOpen(true) }}
      >
        <button
          ref={buttonRef}
          type="button"
          title={node.name}
          draggable={canUpdate}
          onDragStart={canUpdate ? handleDragStart : undefined}
          onClick={() => onNavigate(node.path)}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'flex w-full items-center gap-1.5 rounded-lg py-1.5 pr-7 text-sm transition-colors text-left pointer-coarse:pr-10',
            isActive
              ? 'bg-amber-100 text-amber-800 font-medium dark:bg-amber-950/40 dark:text-amber-300'
              : 'hover:bg-muted text-muted-foreground hover:text-foreground',
            isDragOver && !isActive && 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-400 dark:bg-emerald-950/40 dark:text-emerald-300',
            isDragOver && isActive  && 'ring-1 ring-emerald-400',
          )}
          style={{ paddingLeft: `${8 + level * INDENT}px` }}
        >
          {/* Expand toggle */}
          {hasChildren ? (
            <span
              onClick={toggle}
              className="shrink-0 flex items-center justify-center size-4 rounded hover:bg-muted-foreground/20"
            >
              {lazyStatus === 'loading'
                ? <Loader2 className="size-3 animate-spin" />
                : <ChevronRight className={cn('size-3 transition-transform', expanded && 'rotate-90')} />
              }
            </span>
          ) : (
            <span className="size-4 shrink-0" />
          )}

          {/* Icon */}
          {isActive || (expanded && hasChildren)
            ? <FolderOpen className={cn('size-4 shrink-0', isDragOver ? 'text-emerald-500' : 'text-amber-500')} />
            : <Folder    className={cn('size-4 shrink-0', isDragOver ? 'text-emerald-500' : 'text-amber-400 group-hover:text-amber-500')} />
          }

          {/* Name */}
          <span className="truncate text-xs leading-tight">{node.name}</span>
          {node.path === BILLING_SECTION && <Lock className="size-3 shrink-0 opacity-60" aria-label="Solo lectura" />}

          {/* Drop hint badge */}
          {isDragOver && (
            <span className="ml-auto shrink-0 text-[9px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/50 px-1.5 py-0.5 rounded-full">
              Mover aquí
            </span>
          )}

          {/* File count badge (hidden while drag-over) */}
          {!isDragOver && node.files_count > 0 && (
            <span className="ml-auto shrink-0 text-[10px] text-muted-foreground/60">
              {node.files_count}
            </span>
          )}
        </button>

        <div className={cn(
          'absolute right-0.5 top-1/2 -translate-y-1/2 opacity-0 focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100',
          menuOpen && 'opacity-100',
        )}>
          <FolderActionsMenu
            path={node.path}
            open={menuOpen}
            onOpenChange={setMenuOpen}
            triggerClassName="size-6 pointer-coarse:size-9"
            onNavigate={() => onNavigate(node.path)}
            onRename={() => onRename(node)}
            onMove={() => onMove(node)}
            onDelete={() => onDelete(node)}
          />
        </div>
      </div>

      {/* Children */}
      {expanded && lazyStatus === 'error' && (
        <button
          type="button"
          onClick={() => void loadChildren(node.path)}
          className="w-full py-1 text-left text-[11px] text-destructive hover:underline"
          style={{ paddingLeft: `${30 + (level + 1) * INDENT}px` }}
        >
          No se pudo cargar. Reintentar
        </button>
      )}
      {expanded && children.map((child) => (
        <FolderTreeNode
          key={child.path}
          node={child}
          activePath={activePath}
          level={level + 1}
          {...handlers}
        />
      ))}
    </div>
  )
}
