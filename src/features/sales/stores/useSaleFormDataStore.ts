import { create } from 'zustand'
import { salesService } from '../services/sales.service'
import type { SaleFormDataDocumentTypeDto, SaleFormDataOptionDto } from '../model/saleformdata.dto'

type State = {
  documentTypes: SaleFormDataDocumentTypeDto[]
  igvEnabled: boolean
  igvRate: number
  /** Cómo se declara una venta sin IGV: '20' exonerada, '30' inafecta. */
  igvExemptCode: string
  /** true = al emitir, la venta se envía sola a SUNAT. */
  billingAutoSend: boolean
  currencies: SaleFormDataOptionDto[]
  hasLoaded: boolean
  isLoading: boolean
  isError: boolean
  message: string | null
}

type Action = {
  /** force = true vuelve a pedirlo aunque ya esté cargado (ej. tras cambiar la config. de IGV). */
  load: (force?: boolean) => Promise<void>
  /** Pide el próximo número sin mostrar "cargando" ni bloquear el botón (después de cada venta). */
  refresh: () => Promise<void>
}

// Si el backend no manda monedas, se usan estas dos (las únicas permitidas, contrato §2).
const DEFAULT_CURRENCIES: SaleFormDataOptionDto[] = [
  { value: 'PEN', label: 'Soles (S/)' },
  { value: 'USD', label: 'Dólares ($)' },
]

/** Pide los datos y los pasa a los nombres del store. */
const fetchFormData = async () => {
  const { success, message, data } = await salesService.getFormData()
  if (!success) throw new Error(message)
  return {
    documentTypes: data.document_types ?? [],
    igvEnabled: Boolean(data.igv?.enabled),
    igvRate: Number(data.igv?.rate ?? 0),
    igvExemptCode: data.igv?.exempt_code ?? '20',
    billingAutoSend: data.billing?.auto_send ?? false,
    currencies: data.currencies?.length ? data.currencies : DEFAULT_CURRENCIES,
  }
}

// Cuántas veces se llamó a load(). Si cambia mientras refresh() espera (se cambió de sucursal), su
// respuesta ya no sirve.
let loadCount = 0

/**
 * Datos de arranque de "Realizar venta" (GET /sales/form-data). Se pide al entrar a la
 * pantalla: el IGV puede haber cambiado en Configuración de Ventas, así que siempre se refresca
 * con `load(true)` al montar, pero el resto del tiempo se reutiliza lo ya cargado.
 */
export const useSaleFormDataStore = create<State & Action>((set, get) => ({
  documentTypes: [],
  igvEnabled: true,
  igvRate: 18,
  igvExemptCode: '20',
  billingAutoSend: false,
  currencies: DEFAULT_CURRENCIES,
  hasLoaded: false,
  isLoading: false,
  isError: false,
  message: null,

  load: async (force = false) => {
    if (get().isLoading) return
    if (get().hasLoaded && !force) return
    loadCount++
    set({ isLoading: true, isError: false, message: null })
    try {
      set({ ...(await fetchFormData()), hasLoaded: true, isLoading: false })
    } catch (error: any) {
      set({
        isLoading: false,
        isError: true,
        message:
          error?.response?.data?.message ?? error?.message ?? 'No se pudieron cargar los datos.',
      })
    }
  },

  refresh: async () => {
    if (get().isLoading) return
    const count = loadCount
    try {
      const data = await fetchFormData()
      if (count === loadCount) set(data)
    } catch {
      if (count !== loadCount) return
      // El número anterior ya se usó: se muestra "N° al emitir". Se puede seguir vendiendo, porque el
      // número real lo asigna el backend.
      set({
        documentTypes: get().documentTypes.map((type) => ({ ...type, next_correlative: null })),
      })
    }
  },
}))
