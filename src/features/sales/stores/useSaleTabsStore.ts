// src/features/sales/stores/useSaleTabsStore.ts
import { create } from 'zustand'
import { useSalePosStore } from './useSalePosStore'
import {
  MAX_SALE_TABS,
  createEmptyDraft,
  createEmptyTab,
  createInitialTabsData,
  findTabWithClient,
  hasDraftContent,
  type SaleDraft,
  type SaleTab,
  type SaleTabsData,
} from '../lib/sale-tabs'

/**
 * Pestañas de "Realizar venta" (atender a varios clientes a la vez).
 *
 * Cómo se reparten el trabajo los dos stores:
 *  - `useSalePosStore` = LA MESA DE TRABAJO: la venta que se ve en pantalla (pestaña activa).
 *    Los componentes del POS siguen leyendo y escribiendo solo ahí, no saben nada de pestañas.
 *  - Este store = LAS CARPETAS: la venta de cada cliente que espera en otra pestaña.
 *
 * Por eso la copia de la pestaña ACTIVA dentro de `tabs` puede estar desactualizada: lo vigente
 * está en la mesa. Se sincroniza al cambiar de pestaña y en `getSnapshot()`.
 *
 * Este store NO toca localStorage: eso lo hace `useSaleTabsAutosave` con `SaleTabsStorage`.
 */
type State = {
  /** Dueño de estas pestañas (cada usuario tiene las suyas en localStorage). */
  userId: number | null
  /** true cuando ya se restauraron las pestañas guardadas — antes de eso no se guarda nada. */
  hydrated: boolean
  tabs: SaleTab[]
  activeTabId: string
}

type Action = {
  /** Arranque: pone las pestañas (guardadas o nuevas) y carga la activa en la mesa. */
  hydrate: (userId: number, data: SaleTabsData | null) => void
  /** Abre una pestaña (en blanco o con la venta que se pase) y la activa. false si ya hay 8. */
  openNewTab: (draft?: SaleDraft, options?: { ignoreLimit?: boolean }) => boolean
  switchTab: (tabId: string) => void
  /** Cierra la pestaña (sin preguntar: la confirmación la hace la UI). */
  closeTab: (tabId: string) => void
  /** Tras emitir la venta: se cierra la pestaña de ese cliente. */
  closeActiveTab: () => void
  /** "Descartar todas": borra todas las ventas en curso y deja una "Nueva venta" en blanco. */
  discardAll: () => void
  /**
   * "Empezar venta nueva": deja activa una pestaña en blanco. Si ya hay una vacía la reutiliza
   * (no se llenan de "Nueva venta" repetidas); si no, abre otra (aunque ya haya 8).
   */
  openBlankTab: () => void
  /** ¿Este cliente ya tiene una venta abierta en OTRA pestaña? (null si no). */
  findOtherTabWithClient: (clientId: number) => SaleTab | null
  /** Todas las pestañas con la activa al día (lo que se guarda en localStorage). */
  getSnapshot: () => SaleTabsData
}

/** ¿Son la misma venta? (compara campo por campo; el carrito y el cliente por referencia). */
const isSameDraft = (a: SaleDraft, b: SaleDraft): boolean =>
  (Object.keys(a) as (keyof SaleDraft)[]).every((key) => a[key] === b[key])

/**
 * Guarda lo que hay en la mesa dentro de la carpeta de la pestaña activa.
 * `updatedAt` solo se actualiza si la venta cambió de verdad: así una pestaña abandonada
 * sigue "vieja" aunque se vuelva a abrir la pantalla (y puede vencer a los 7 días).
 */
const saveActiveDraft = (tabs: SaleTab[], activeTabId: string): SaleTab[] => {
  const draft = useSalePosStore.getState().getDraft()
  return tabs.map((tab) => {
    if (tab.id !== activeTabId || isSameDraft(tab.draft, draft)) return tab
    return { ...tab, draft, updatedAt: Date.now() }
  })
}

const initial = createInitialTabsData()

export const useSaleTabsStore = create<State & Action>((set, get) => ({
  userId: null,
  hydrated: false,
  tabs: initial.tabs,
  activeTabId: initial.activeTabId,

  hydrate: (userId, data) => {
    const next = data ?? createInitialTabsData()
    // Si la activa guardada no existe (datos raros), se usa la primera.
    const active = next.tabs.find((t) => t.id === next.activeTabId) ?? next.tabs[0]

    useSalePosStore.getState().loadDraft(active.draft)
    set({ userId, hydrated: true, tabs: next.tabs, activeTabId: active.id })
  },

  openNewTab: (draft = createEmptyDraft(), options = {}) => {
    const { tabs, activeTabId } = get()
    if (tabs.length >= MAX_SALE_TABS && !options.ignoreLimit) return false

    const newTab = createEmptyTab(draft)
    // 1) la venta actual vuelve a su carpeta  2) la nueva pasa a la mesa
    const savedTabs = saveActiveDraft(tabs, activeTabId)
    useSalePosStore.getState().loadDraft(newTab.draft)

    set({ tabs: [...savedTabs, newTab], activeTabId: newTab.id })
    return true
  },

  switchTab: (tabId) => {
    const { tabs, activeTabId } = get()
    if (tabId === activeTabId) return
    const target = tabs.find((t) => t.id === tabId)
    if (!target) return

    // 1) la venta actual vuelve a su carpeta  2) la de la otra pestaña pasa a la mesa
    const savedTabs = saveActiveDraft(tabs, activeTabId)
    useSalePosStore.getState().loadDraft(target.draft)

    set({ tabs: savedTabs, activeTabId: tabId })
  },

  closeTab: (tabId) => {
    const { tabs, activeTabId } = get()
    const index = tabs.findIndex((t) => t.id === tabId)
    if (index === -1) return

    let remaining = tabs.filter((t) => t.id !== tabId)

    // Cerrar una pestaña que no se está viendo: la mesa no cambia.
    if (tabId !== activeTabId) {
      set({ tabs: remaining })
      return
    }

    // Era la única: queda una "Nueva venta" en blanco para seguir atendiendo.
    if (remaining.length === 0) {
      remaining = [createEmptyTab()]
    }

    // Se activa la vecina (la que quedó en su lugar, o la anterior si era la última).
    const neighbor = remaining[Math.min(index, remaining.length - 1)]
    useSalePosStore.getState().loadDraft(neighbor.draft)

    set({ tabs: remaining, activeTabId: neighbor.id })
  },

  closeActiveTab: () => get().closeTab(get().activeTabId),

  discardAll: () => {
    const fresh = createInitialTabsData()
    useSalePosStore.getState().loadDraft(fresh.tabs[0].draft)
    // El guardado automático escribe esto en localStorage (las ventas viejas desaparecen).
    set({ tabs: fresh.tabs, activeTabId: fresh.activeTabId })
  },

  openBlankTab: () => {
    // La activa se lee de la mesa (su copia en `tabs` puede estar vieja).
    if (!hasDraftContent(useSalePosStore.getState().getDraft())) return // ya está en una vacía

    const { tabs, activeTabId } = get()
    const blank = tabs.find((tab) => tab.id !== activeTabId && !hasDraftContent(tab.draft))
    if (blank) get().switchTab(blank.id)
    else get().openNewTab(undefined, { ignoreLimit: true })
  },

  // Las otras pestañas tienen su venta al día en `tabs` (solo la activa vive en la mesa, y esa
  // se excluye), así que basta con buscar ahí.
  findOtherTabWithClient: (clientId) => {
    const { tabs, activeTabId } = get()
    return findTabWithClient(tabs, clientId, activeTabId)
  },

  getSnapshot: () => {
    const { tabs, activeTabId } = get()
    return { tabs: saveActiveDraft(tabs, activeTabId), activeTabId }
  },
}))
