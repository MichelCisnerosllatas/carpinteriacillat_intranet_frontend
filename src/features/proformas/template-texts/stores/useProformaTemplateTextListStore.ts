import { create } from 'zustand'
import { proformaTemplateTextsService } from '../services/proforma-template-texts.service'
import type { ProformaTemplateTextApiItem } from '../model/proformatemplatetextget.dto'
import type { ProformaTemplateText } from '../data/schema'

type State = {
  hasLoaded: boolean
  isFetching: boolean
  isError: boolean
  message: string | null
  items: ProformaTemplateText[]
  templateId: number | null
  /** false = loadByTemplate() reutiliza los datos ya cargados (hasLoaded) en vez de pedirlos de nuevo. Por defecto true: la pantalla vuelve a pedir la lista cada vez que se entra a la ruta. */
  forceReload: boolean
}

type Action = {
  setForceReload: (value: boolean) => void
  loadByTemplateText: (templateId: number) => Promise<boolean>
  reset: () => void
}

const mapFromApi = (item: ProformaTemplateTextApiItem): ProformaTemplateText => ({
  id: item.id,
  templateId: item.template_id,
  key: item.key,
  title: item.title,
  content: item.content,
  visible: !!item.visible,
  order: item.order,
  createdAt: item.pdftemplatetext_created_at ?? item.created_at,
  updatedAt: item.pdftemplatetext_updated_at ?? item.updated_at ?? '',
})

export const useProformaTemplateTextListStore = create<State & Action>((set, get) => ({
  hasLoaded: false,
  isFetching: false,
  isError: false,
  message: null,
  items: [],
  templateId: null,
  forceReload: true,

  setForceReload: (value) => set({ forceReload: value }),

  loadByTemplateText: async (templateId) => {
    if (!get().forceReload && get().hasLoaded && get().templateId === templateId) return true
    set({ isFetching: true, templateId })
    try {
      const response = await proformaTemplateTextsService.getList({
        template_id: templateId,
        per_page: 100,
      })
      if (!response.success) throw new Error(response.message)
      const items = response.data.map(mapFromApi).sort((a, b) => a.order - b.order)
      set({ hasLoaded: true, isFetching: false, isError: false, message: response.message, items })
      return true
    } catch (error: any) {
      // console.warn (no .error): esto ya se maneja con el botón "Reintentar" en la UI — un
      // timeout aquí no es un bug, es el backend local (php artisan serve, una request a la vez)
      // ocupado con el preview-style que corre en paralelo. .error dispararía el overlay de
      // "Issues" de Next en cada timeout, que es ruido para algo que el usuario ya puede resolver.
      console.warn('[pdf-template-texts] error al cargar:', error)
      set({
        hasLoaded: true,
        isFetching: false,
        isError: true,
        message: error?.response?.data?.message ?? error?.message ?? 'Error al cargar.',
      })
      return false
    }
  },

  reset: () =>
    set({
      hasLoaded: false,
      isFetching: false,
      isError: false,
      message: null,
      items: [],
      templateId: null,
    }),
}))
