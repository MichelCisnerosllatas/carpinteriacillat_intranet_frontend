import { create } from 'zustand'
import { trackListLoads } from '@/shared/lib/list-refresh/list-freshness'
import { productsServicesService } from '../services/products-services.service'
import { getStateOption } from '@/shared/config/entity-states'
import { getProductServiceCoverImageUrl, getProductServiceGalleryImages } from '../lib/getProductServiceGalleryImages'
import type { ProductServiceListRequestDto } from '../model/productserviceget.dto'
import type { ProductServiceJoinApiItem } from '../model/product-service-api-item.dto'
import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'
import type { ProductService } from '../data/schema'

type State = {
  hasLoaded: boolean
  isInitialLoading: boolean
  isFetching: boolean
  isError: boolean
  message: string | null
  items: ProductService[]
  links: LinksPaginationType | null
  meta: MetaPaginationType | null
  filters: ProductServiceListRequestDto
  currentItem: ProductService | null
  /** false = load() reutiliza los datos ya cargados (hasLoaded) en vez de pedirlos de nuevo. Por defecto true: la pantalla vuelve a pedir la lista cada vez que se entra a la ruta. */
  forceReload: boolean
}

type Action = {
  setForceReload: (value: boolean) => void
  load: (params?: ProductServiceListRequestDto) => Promise<boolean>
  loadById: (id: number) => Promise<boolean>
  setCurrentItem: (item: ProductService | null) => void
  reset: () => void
}

const defaultFilters: ProductServiceListRequestDto = {
  page: 1, per_page: 10, search: '', type: undefined, status: undefined,
}

const mapFromApi = (item: ProductServiceJoinApiItem): ProductService => {
  const stateOpt = getStateOption(item.status)
  return {
    id: item.id,
    furnitureId: item.furniture_id,
    furnitureName: item.furniture?.furniture_name ?? null,
    furnitureCategory: item.furniture?.category?.category_name ?? null,
    furnitureColor: item.furniture?.type_color?.typecolor_name ?? null,
    furnitureWood: item.furniture?.type_wood?.typewood_name ?? null,
    coverImageUrl: getProductServiceCoverImageUrl(item),
    galleryImages: getProductServiceGalleryImages(item),
    name: item.name,
    description: item.description,
    unit: item.unit,
    defaultPrice: Number(item.default_price),
    type: item.type,
    status: item.status === 1 ? 'active' : 'inactive',
    statusLabel: stateOpt.label,
    stateValue: item.status,
    createdAt: item.productservice_created_at ?? item.created_at,
    updatedAt: item.productservice_updated_at ?? item.updated_at ?? '',
  }
}

export const useProductServiceListStore = create<State & Action>((set, get) => ({
  hasLoaded: false, isInitialLoading: false, isFetching: false,
  isError: false, message: null, items: [], links: null, meta: null,
  filters: defaultFilters, currentItem: null,
  forceReload: true,

  setForceReload: (value) => set({ forceReload: value }),
  setCurrentItem: (item) => set({ currentItem: item }),

  loadById: async (id) => {
    set({ isFetching: true })
    try {
      const response = await productsServicesService.getById(id)
      if (!response.success) throw new Error(response.message)
      const mapped = mapFromApi(response.data)
      set({ isFetching: false, currentItem: mapped, hasLoaded: true })
      return true
    } catch (error: any) {
      set({ isFetching: false, isError: true, message: error?.response?.data?.message ?? error?.message ?? 'Error al cargar.' })
      return false
    }
  },

  load: async (params = {}) => {
    if (get().isFetching) return false
    if (!get().forceReload && get().hasLoaded) return true
    const nextFilters = { ...get().filters, ...params }
    set({ filters: nextFilters, isFetching: true })
    try {
      const response = await productsServicesService.getList(nextFilters)
      if (!response.success) throw new Error(response.message)
      set({
        hasLoaded: true, isInitialLoading: false, isFetching: false, isError: false,
        message: response.message,
        items: response.data.map(mapFromApi),
        links: response.links, meta: response.meta,
        filters: { ...nextFilters, page: response.meta?.current_page ?? nextFilters.page, per_page: response.meta?.per_page ?? nextFilters.per_page },
      })
      return true
    } catch (error: any) {
      set({ hasLoaded: true, isInitialLoading: false, isFetching: false, isError: true, message: error?.response?.data?.message ?? error?.message ?? 'Error al cargar.' })
      return false
    }
  },

  reset: () => set({ hasLoaded: false, isInitialLoading: false, isFetching: false, isError: false, message: null, items: [], links: null, meta: null, filters: defaultFilters }),
}))

// Para no pedir la lista dos veces seguidas (ver loadOnEnter).
trackListLoads(useProductServiceListStore)
