import { create } from 'zustand'
import { trackListLoads } from '@/shared/lib/list-refresh/list-freshness'
import { sectionImagesService } from '../services/sectionimages.service'
import { getVisibilityStateOption } from '@/shared/config/entity-states'
import { buildImageUrl } from '@/shared/lib/images'
import type { SectionImageListRequestDto, SectionImageJoinApiItem } from '../model/sectionimageget.dto'
import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'
import type { SectionImage } from '../data/schema'

type State = {
  hasLoaded: boolean
  isInitialLoading: boolean
  isFetching: boolean
  isError: boolean
  message: string | null
  items: SectionImage[]
  links: LinksPaginationType | null
  meta: MetaPaginationType | null
  filters: SectionImageListRequestDto
  /**
   * Filtros con los que se cargaron los `items` que hay AHORA en el store (null = nada cargado).
   * `filters` cambia apenas empieza un load(); este solo cuando llega su respuesta. Sirve para saber
   * si las fotos en memoria son de la sección que se está viendo o restos de otra (store compartido).
   */
  loadedFilters: SectionImageListRequestDto | null
  currentItem: SectionImage | null
  /** false = load() reutiliza los datos ya cargados (hasLoaded) en vez de pedirlos de nuevo. Por defecto true: la pantalla vuelve a pedir la lista cada vez que se entra a la ruta. */
  forceReload: boolean
}

type Action = {
  setForceReload: (value: boolean) => void
  load: (params?: SectionImageListRequestDto) => Promise<boolean>
  loadById: (id: number) => Promise<boolean>
  setCurrentItem: (item: SectionImage | null) => void
  reset: () => void
}

const defaultFilters: SectionImageListRequestDto = { page: 1, per_page: 10, search: '', state: undefined }

/**
 * Número de la última petición de load(). Gana siempre la ÚLTIMA: si llega la respuesta de una
 * anterior (ej. la del hero de Servicios cuando ya se entró al banner de Inicio), se descarta.
 */
let latestLoadId = 0

/** Convierte una foto del API (endpoint _join) al tipo SectionImage que usa la UI. */
export const mapSectionImageFromApi = (item: SectionImageJoinApiItem): SectionImage => {
  const stateOpt = getVisibilityStateOption(item.sectionimage_state)
  return {
    id: item.id_section_image,
    // El endpoint `_join` (el único que usa este módulo, para lista y detalle) NO trae
    // `id_section`/`id_image` a nivel raíz — solo existen anidados dentro de `section`/`image`.
    // Leerlos como `item.id_section`/`item.id_image` daba siempre `undefined`.
    idSection: item.section?.id_section ?? 0,
    sectionName: item.section?.section_name ?? '',
    navigationName: item.section?.navigation?.navigation_name ?? null,
    idImage: item.image?.id_image ?? 0,
    imageName: item.image?.image_name ?? '',
    imageUrl: buildImageUrl(item.image?.image_patch) ?? '',
    objectFit: item.sectionimage_fix ?? null,
    title: item.sectionimage_title ?? null,
    description: item.sectionimage_description ?? null,
    label: item.sectionimage_label ?? null,
    link: item.sectionimage_link ?? null,
    linkLabel: item.sectionimage_link_label ?? null,
    variant: item.sectionimage_variant ?? null,
    idSectionItem: item.section_item?.id_section_item ?? item.id_section_item ?? null,
    sectionItemTitle: item.section_item?.sectionitem_title ?? null,
    order: item.sectionimage_order ?? null,
    status: item.sectionimage_state === 1 ? 'active' : 'inactive',
    statusLabel: stateOpt.label,
    stateValue: item.sectionimage_state,
    createdAt: item.sectionimage_created_at,
    updatedAt: item.sectionimage_updated_at ?? '',
    createdAtFormatted: item.sectionimage_created_at_format ?? null,
    updatedAtFormatted: item.sectionimage_updated_at_format ?? null,
  }
}

export const useSectionImageListStore = create<State & Action>((set, get) => ({
  hasLoaded: false, isInitialLoading: false, isFetching: false,
  isError: false, message: null, items: [], links: null, meta: null,
  filters: defaultFilters, loadedFilters: null, currentItem: null,
  forceReload: true,

  setForceReload: (value) => set({ forceReload: value }),
  setCurrentItem: (item) => set({ currentItem: item }),

  loadById: async (id) => {
    set({ isFetching: true })
    try {
      const response = await sectionImagesService.getById(id)
      if (!response.success) throw new Error(response.message)
      const mapped = mapSectionImageFromApi(response.data)
      set({ isFetching: false, currentItem: mapped, hasLoaded: true })
      return true
    } catch (error: any) {
      set({ isFetching: false, isError: true, message: error?.response?.data?.message ?? error?.message ?? 'Error al cargar.' })
      return false
    }
  },

  load: async (params = {}) => {
    if (!get().forceReload && get().hasLoaded) return true
    // Antes: "si ya hay una petición en curso, no hagas nada". Con el store compartido eso perdía
    // la carga de la sección nueva y dejaba las fotos de la anterior. Ahora gana la última.
    const loadId = ++latestLoadId
    const nextFilters = { ...get().filters, ...params }
    set({ filters: nextFilters, isFetching: true })
    try {
      const response = await sectionImagesService.getList(nextFilters)
      if (loadId !== latestLoadId) return false // llegó tarde: ya hay una petición más nueva
      if (!response.success) throw new Error(response.message)
      const appliedFilters = { ...nextFilters, page: response.meta?.current_page ?? nextFilters.page, per_page: response.meta?.per_page ?? nextFilters.per_page }
      set({
        hasLoaded: true, isInitialLoading: false, isFetching: false, isError: false,
        message: response.message,
        items: response.data.map(mapSectionImageFromApi),
        links: response.links, meta: response.meta,
        filters: appliedFilters,
        loadedFilters: appliedFilters,
      })
      return true
    } catch (error: any) {
      if (loadId !== latestLoadId) return false
      set({ hasLoaded: true, isInitialLoading: false, isFetching: false, isError: true, message: error?.response?.data?.message ?? error?.message ?? 'Error al cargar.' })
      return false
    }
  },

  reset: () => set({ hasLoaded: false, isInitialLoading: false, isFetching: false, isError: false, message: null, items: [], links: null, meta: null, filters: defaultFilters, loadedFilters: null }),
}))

// Para no pedir la lista dos veces seguidas (ver loadOnEnter).
trackListLoads(useSectionImageListStore)
