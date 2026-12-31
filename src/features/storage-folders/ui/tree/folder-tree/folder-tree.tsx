'use client'

import { Folder, Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { StorageFolderTreeNode } from '../../../data/schema'
import { FolderTreeNode, type FolderTreeHandlers } from './folder-tree-node'

// ── Public tree ───────────────────────────────────────────────────────────────

interface FolderTreeProps extends Omit<FolderTreeHandlers, 'onNavigate'> {
  tree:         StorageFolderTreeNode[]
  activePath:   string | null
  isLoading:    boolean
  isError?:     boolean
  onNavigate:   (path: string | null) => void
}

export function FolderTree({ tree, activePath, isLoading, isError, onNavigate, ...handlers }: FolderTreeProps) {
  return (
    <div className="flex flex-col gap-0.5 overflow-y-auto">
      {/* Root entry: no recibe elementos, solo contiene las carpetas fijas */}
      <button
        type="button"
        onClick={() => onNavigate(null)}
        className={cn(
          'flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm transition-colors text-left',
          activePath === null
            ? 'bg-amber-100 text-amber-800 font-medium dark:bg-amber-950/40 dark:text-amber-300'
            : 'hover:bg-muted text-muted-foreground hover:text-foreground',
        )}
      >
        <span className="size-4 shrink-0" />
        <Folder className={cn('size-4 shrink-0', activePath === null ? 'text-amber-500' : 'text-amber-400')} />
        <span className="text-xs font-medium">Storage (raíz)</span>
      </button>

      {isLoading ? (
        <div className="flex items-center gap-2 px-4 py-2 text-xs text-muted-foreground">
          <Loader2 className="size-3 animate-spin" />
          Cargando árbol...
        </div>
      ) : isError ? (
        <p className="px-4 py-2 text-xs text-destructive">No se pudo cargar el árbol.</p>
      ) : (
        tree.map((node) => (
          <FolderTreeNode
            key={node.path}
            node={node}
            activePath={activePath}
            onNavigate={onNavigate}
            {...handlers}
          />
        ))
      )}
    </div>
  )
}
