import { create } from 'zustand'
import { serverFoldersService } from '../services/storage-folders.service'
import type { StorageFolderTreeNode } from '../data/schema'

/**
 * El árbol trae completas las carpetas públicas y privadas. En facturación llega solo el primer
 * nivel (hay varias carpetas por comprobante): el resto se pide al abrir cada una (loadChildren).
 */
type State = {
  tree:           StorageFolderTreeNode[]
  /** Subcarpetas pedidas al abrir una carpeta, por ruta. */
  childrenByPath: Record<string, StorageFolderTreeNode[]>
  childrenStatus: Record<string, 'loading' | 'error'>
  hasLoaded:      boolean
  isFetching:     boolean
  isError:        boolean
}

type LoadMode = 'clear' | 'keep' | 'refresh'

type Action = {
  /**
   * Qué hacer con las subcarpetas ya pedidas: 'clear' las olvida (al entrar a la pantalla), 'keep' las
   * deja igual y 'refresh' las vuelve a pedir sin cerrar lo que el usuario tiene abierto.
   */
  load:         (opened?: LoadMode) => Promise<void>
  loadChildren: (path: string) => Promise<void>
  reset:        () => void
}

const PER_PAGE = 100
const MAX_PARALLEL = 2

// Una sola carga del árbol a la vez (ver load)
let running: Promise<void> | null = null
let reloadPending = false

const initialState: State = {
  tree: [], childrenByPath: {}, childrenStatus: {},
  hasLoaded: false, isFetching: false, isError: false,
}

export const useStorageFolderTreeStore = create<State & Action>((set, get) => ({
  ...initialState,

  load: (opened = 'clear') => {
    if (running) {
      // 'keep' llega tras un cambio (crear, mover, borrar…): la carga en curso puede no incluirlo
      if (opened === 'keep') reloadPending = true
      return running
    }

    const run = async (mode: LoadMode) => {
      try {
        const res = await serverFoldersService.getAll()
        set({
          hasLoaded: true, isError: false,
          tree: (res.data ?? []) as StorageFolderTreeNode[],
          ...(mode === 'clear' ? { childrenByPath: {}, childrenStatus: {} } : {}),
        })
        if (mode === 'refresh') await refreshChildren(Object.keys(get().childrenByPath))
      } catch {
        set({ hasLoaded: true, isError: true })
      }
    }

    // De a pocas: el usuario puede tener muchas carpetas abiertas
    const refreshChildren = async (paths: string[]) => {
      const worker = async () => {
        for (let path = paths.shift(); path !== undefined; path = paths.shift()) await get().loadChildren(path)
      }
      await Promise.all(Array.from({ length: MAX_PARALLEL }, worker))
    }

    set({ isFetching: true, isError: false })
    running = (async () => {
      let mode = opened
      do {
        reloadPending = false
        await run(mode)
        mode = 'keep'
      } while (reloadPending)
      running = null
      set({ isFetching: false })
    })()

    return running
  },

  loadChildren: async (path) => {
    if (get().childrenStatus[path] === 'loading') return
    set((s) => ({ childrenStatus: { ...s.childrenStatus, [path]: 'loading' } }))
    try {
      const children: StorageFolderTreeNode[] = []
      let page = 1
      let lastPage = 1
      do {
        const res = await serverFoldersService.getList({ path, page, per_page: PER_PAGE })
        children.push(...(res.data ?? []).map((folder) => ({ ...folder, children: [] })))
        lastPage = res.meta?.last_page ?? 1
      } while (++page <= lastPage)

      set((s) => {
        const childrenStatus = { ...s.childrenStatus }
        delete childrenStatus[path]
        return { childrenStatus, childrenByPath: { ...s.childrenByPath, [path]: children } }
      })
    } catch (error: any) {
      set((s) => {
        const childrenByPath = { ...s.childrenByPath }
        // Ya no existe: se olvida, para no volver a pedirla en cada actualización
        if (error?.response?.status === 404) delete childrenByPath[path]
        return { childrenByPath, childrenStatus: { ...s.childrenStatus, [path]: 'error' } }
      })
    }
  },

  reset: () => set(initialState),
}))

/** ¿Hay alguna petición del árbol en curso, sea completo o de una carpeta? */
export const isTreeBusy = (s: State) =>
  s.isFetching || Object.values(s.childrenStatus).includes('loading')
