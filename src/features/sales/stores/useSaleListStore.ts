import { create } from 'zustand'
import { trackListLoads } from '@/shared/lib/list-refresh/list-freshness'
import { UNBILLED_STATUSES } from '../data/billing'
import { installmentsFromDto } from '../lib/installments'
import { getAffectation } from '../lib/sale-pos/tax-operations'
import { salesService } from '../services/sales.service'
import type { SaleListRequestDto, SaleJoinApiItem } from '../model/saleget.dto'
import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'
import type { SaleBillingApiBlock } from '../model/sale-api-item.dto'
import type { Sale, SaleBilling } from '../data/schema'

type State = {
  hasLoaded: boolean
  isInitialLoading: boolean
  isFetching: boolean
  isError: boolean
  message: string | null
  items: Sale[]
  links: LinksPaginationType | null
  meta: MetaPaginationType | null
  filters: SaleListRequestDto
  currentItem: Sale | null
  /** Carga de UNA venta (loadOne). Va aparte de la lista para que no se mezclen. */
  isFetchingOne: boolean
  oneError: string | null
  /** false = load() reutiliza los datos ya cargados (hasLoaded) en vez de pedirlos de nuevo. Por defecto true: la pantalla vuelve a pedir la lista cada vez que se entra a la ruta. */
  forceReload: boolean
}

type Action = {
  setForceReload: (value: boolean) => void
  load: (params?: SaleListRequestDto) => Promise<boolean>
  loadOne: (id: number) => Promise<boolean>
  setCurrentItem: (item: Sale | null) => void
  reset: () => void
}

// Número de la última petición de loadOne: una respuesta atrasada no pisa a la venta que está abierta.
let lastLoadOne = 0

const defaultFilters: SaleListRequestDto = {
  page: 1,
  per_page: 10,
  search: '',
  status: undefined,
  payment_status: undefined,
  billing_status: UNBILLED_STATUSES, // las aceptadas y anuladas están en Facturación
  client_id: undefined,
  user_id: undefined,
  date_from: '',
  date_to: '',
}

export const mapBillingFromApi = (billing?: SaleBillingApiBlock): SaleBilling => ({
  status: billing?.status ?? 'no_enviado',
  label: billing?.label ?? 'No enviado',
  tone: billing?.tone ?? 'neutral',
  message: billing?.message ?? null,
  sentAt: billing?.sent_at ?? null,
  sunatCode: billing?.sunat_code ?? null,
  observations: billing?.observations ?? [],
  files: billing?.files
    ? {
        pdfA4: billing.files.pdf_a4 ?? null,
        pdfTicket: billing.files.pdf_ticket_80 ?? null,
        xml: billing.files.xml ?? null,
        cdr: billing.files.cdr_xml ?? null,
      }
    : null,
  void: billing?.void
    ? {
        isAccepted: billing.void.accepted,
        reason: billing.void.reason,
        requestedAt: billing.void.requested_at,
        ticket: billing.void.ticket,
        files: {
          pdfA4: billing.void.files.pdf_a4 ?? null,
          pdfTicket: billing.void.files.pdf_ticket_80 ?? null,
          xml: billing.void.files.xml ?? null,
          cdr: billing.void.files.cdr_xml ?? null,
        },
      }
    : null,
  canSend: billing?.can_send ?? false,
  canCorrect: billing?.can_correct ?? false,
  canVoid: billing?.can_void ?? false,
  voidDaysLeft: billing?.void_days_left ?? null,
  voidExpired: billing?.void_expired ?? false,
  cancelledByNote: billing?.cancelled_by_note ?? null,
  canCheck: billing?.can_check ?? false,
  canCreateNote: billing?.can_create_note ?? false,
  canRecover: billing?.can_recover ?? false,
  autoCheck: billing?.auto_check ?? false,
})

export const mapSaleFromApi = (item: SaleJoinApiItem): Sale => ({
  // El endpoint -join (detalle por id) no siempre trae los ids planos (client_id,
  // sale_document_type_id) — solo el objeto anidado (client.id, sale_document_type.id...). Se usa
  // ese como respaldo, si no, los selects de la cabecera quedan sin valor al editar aunque el
  // resto del formulario cargue bien (mismo criterio que proformas).
  id: item.id,
  clientId: item.client_id ?? item.client?.id ?? null,
  clientBusinessName: item.client?.business_name ?? null,
  clientDocument: item.client?.document_number ?? null,
  saleDocumentTypeId: item.sale_document_type_id ?? item.sale_document_type?.id ?? null,
  saleDocumentTypeName: item.sale_document_type?.name ?? null,
  saleDocumentTypeCode: item.sale_document_type?.code ?? null,
  series: item.series,
  correlative: item.correlative,
  code: item.code,
  issueDate: item.issue_date,
  issueDateFormatted: item.issue_date_formatted,
  dueDate: item.due_date,
  dueDateFormatted: item.due_date_formatted,
  isTaxed: item.is_taxed,
  igvAffectation: getAffectation(item.igv_affectation, item.is_taxed),
  igvRateApplied: item.igv_rate_applied !== null ? Number(item.igv_rate_applied) : null,
  paymentMethod: item.payment_method,
  subtotal: Number(item.subtotal),
  tax: Number(item.tax),
  total: Number(item.total),
  discountTotal: Number(item.discount_total ?? 0),
  proformaId: item.proforma_id ?? null,
  proformaCode: item.proforma_code ?? null,
  userId: item.user_id ?? null,
  sellerName: item.seller_name ?? null,
  companyBranchId: item.company_branch_id ?? null,
  branchName: item.branch_name ?? null,
  amountPaid: Number(item.amount_paid),
  balance: Number(item.balance),
  paymentStatus: item.payment_status,
  currency: item.currency,
  status: item.status,
  billing: mapBillingFromApi(item.billing),
  observation: item.observation,
  showObservation: item.show_observation ?? false,
  details: (item.details ?? []).map((d) => ({
    id: d.id,
    productServiceId: d.product_service_id,
    description: d.description,
    unit: d.unit,
    quantity: Number(d.quantity),
    unitPrice: Number(d.unit_price),
    discount: Number(d.discount ?? 0),
    subtotal: Number(d.subtotal),
    tax: d.tax !== null ? Number(d.tax) : null,
    total: Number(d.total),
    order: d.order,
  })),
  payments: (item.payments ?? []).map((p) => ({
    id: p.id,
    amount: Number(p.amount),
    paymentDate: p.payment_date,
    paymentMethod: p.payment_method,
    observation: p.observation,
    createdAt: p.salepayment_created_at ?? p.created_at,
  })),
  installments: installmentsFromDto(item.installments),
  currentInstallments: installmentsFromDto(item.current_installments),
  createdAt: item.sale_created_at ?? item.created_at,
  updatedAt: item.sale_updated_at ?? item.updated_at ?? '',
})

export const useSaleListStore = create<State & Action>((set, get) => ({
  hasLoaded: false,
  isInitialLoading: false,
  isFetching: false,
  isError: false,
  message: null,
  items: [],
  links: null,
  meta: null,
  filters: defaultFilters,
  currentItem: null,
  isFetchingOne: false,
  oneError: null,
  forceReload: true,

  setForceReload: (value) => set({ forceReload: value }),
  setCurrentItem: (item) => set({ currentItem: item }),

  load: async (params = {}) => {
    if (get().isFetching) return false
    if (!get().forceReload && get().hasLoaded) return true
    const nextFilters = { ...get().filters, ...params }
    set({ filters: nextFilters, isFetching: true })
    try {
      const response = await salesService.getList(nextFilters)
      if (!response.success) throw new Error(response.message)
      set({
        hasLoaded: true,
        isInitialLoading: false,
        isFetching: false,
        isError: false,
        message: response.message,
        items: response.data.map(mapSaleFromApi),
        links: response.links,
        meta: response.meta,
        filters: {
          ...nextFilters,
          page: response.meta?.current_page ?? nextFilters.page,
          per_page: response.meta?.per_page ?? nextFilters.per_page,
        },
      })
      return true
    } catch (error: any) {
      set({
        hasLoaded: true,
        isInitialLoading: false,
        isFetching: false,
        isError: true,
        message: error?.response?.data?.message ?? error?.message ?? 'Error al cargar.',
      })
      return false
    }
  },

  loadOne: async (id) => {
    const request = ++lastLoadOne
    set({ isFetchingOne: true, oneError: null })
    try {
      const response = await salesService.getById(id)
      if (!response.success) throw new Error(response.message)
      if (request !== lastLoadOne) return true
      const sale = mapSaleFromApi(response.data)
      set((state) => ({
        isFetchingOne: false,
        currentItem: sale,
        // También en la lista: si se vuelve a abrir, ya sale con el saldo nuevo.
        items: state.items.map((item) => (item.id === id ? sale : item)),
      }))
      return true
    } catch (error: any) {
      if (request !== lastLoadOne) return false
      set({
        isFetchingOne: false,
        oneError: error?.response?.data?.message ?? error?.message ?? 'Error al cargar.',
      })
      return false
    }
  },

  reset: () =>
    set({
      hasLoaded: false,
      isInitialLoading: false,
      isFetching: false,
      isError: false,
      message: null,
      items: [],
      links: null,
      meta: null,
      filters: defaultFilters,
    }),
}))

// Para no pedir la lista dos veces seguidas (ver loadOnEnter).
trackListLoads(useSaleListStore)
