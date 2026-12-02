import { create } from 'zustand'
import type { DashboardFiltersValue } from '@/shared/ui/dashboard'
import { saveFile } from '@/shared/lib/save-file'
import { getBlobErrorMessage, reportsService } from '../services/reports.service'
import { buildReportParams, isReportPeriodReady } from '../lib/build-report-params'
import { createDefaultReportFilters, DEFAULT_PER_PAGE } from '../lib/report-url'
import type { ReportDataDto, ReportFileFormat, ReportKey } from '../model/report.dto'
import type { ReportFiltersState, ReportPagination } from '../model/report-filters'

const MIME_TYPES: Record<ReportFileFormat, string> = {
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pdf: 'application/pdf',
}

/** Filtros específicos que se cambian con setFilter (el periodo tiene su propia acción). */
export type ReportSpecificFilterKey = Exclude<keyof ReportFiltersState, 'period'>

/** Resultado de exportar, para que la UI avise si el archivo es parcial. */
export type ReportExportResult =
  | { ok: true; truncated: boolean; rowsExported: number | null; rowsTotal: number | null }
  | { ok: false; message: string }

type State = {
  /** Reporte de la página abierta (null hasta que la página lo fija con init). */
  report: ReportKey | null
  filters: ReportFiltersState
  pagination: ReportPagination
  data: ReportDataDto | null
  isFetching: boolean
  isError: boolean
  message: string | null
  exporting: ReportFileFormat | null
}

type Action = {
  /** Lo llama la página al montarse: fija el reporte y los filtros leídos de la URL. */
  init: (report: ReportKey, filters: ReportFiltersState, pagination: ReportPagination) => void
  setPeriod: (period: DashboardFiltersValue) => void
  /** Cambia un filtro específico. Vuelve a la página 1 (el total de filas cambia). */
  setFilter: <K extends ReportSpecificFilterKey>(key: K, value: ReportFiltersState[K]) => void
  setPage: (page: number) => void
  setPerPage: (perPage: number) => void
  load: () => Promise<boolean>
  exportFile: (format: ReportFileFormat) => Promise<ReportExportResult>
  /** Limpia todo (al salir de la página): una respuesta en camino ya no se pinta. */
  reset: () => void
}

const initialState = (): State => ({
  report: null,
  filters: createDefaultReportFilters(),
  pagination: { page: 1, perPage: DEFAULT_PER_PAGE },
  data: null,
  isFetching: false,
  isError: false,
  message: null,
  exporting: null,
})

// Cada consulta lleva un número: si llega una respuesta vieja (el usuario cambió un filtro o de
// página mientras cargaba) se descarta, así nunca se pinta un reporte con etiquetas que no corresponden.
let lastRequestId = 0

export const useReportStore = create<State & Action>((set, get) => ({
  ...initialState(),

  init: (report, filters, pagination) => {
    lastRequestId++
    set({ ...initialState(), report, filters, pagination })
  },

  setPeriod: (period) =>
    set((state) => ({ filters: { ...state.filters, period }, pagination: { ...state.pagination, page: 1 } })),

  setFilter: (key, value) =>
    set((state) => ({ filters: { ...state.filters, [key]: value }, pagination: { ...state.pagination, page: 1 } })),

  setPage: (page) => set((state) => ({ pagination: { ...state.pagination, page } })),

  setPerPage: (perPage) => set({ pagination: { page: 1, perPage } }),

  load: async () => {
    const { report, filters, pagination } = get()
    if (!report || !isReportPeriodReady(report, filters)) return false
    const requestId = ++lastRequestId

    set({ isFetching: true, isError: false, message: null })
    try {
      const response = await reportsService.get(report, buildReportParams(report, filters, pagination))
      if (requestId !== lastRequestId) return false
      if (!response.success) throw new Error(response.message)
      set({ data: response.data, isFetching: false })
      // La URL pidió una página que ya no existe (ej. ?page=9 con 2 páginas): se va a la última.
      const lastPage = response.data.table_meta?.last_page
      if (lastPage && pagination.page > lastPage) set({ pagination: { ...pagination, page: lastPage } })
      return true
    } catch (error: any) {
      if (requestId !== lastRequestId) return false
      set({
        isFetching: false,
        isError: true,
        message: error?.response?.data?.message ?? error?.message ?? 'No se pudo generar el reporte.',
      })
      return false
    }
  },

  // Exporta con los MISMOS filtros de la pantalla (sin paginación: el archivo lleva todas las filas).
  exportFile: async (format) => {
    const { report, filters } = get()
    if (!report || !isReportPeriodReady(report, filters)) return { ok: false, message: 'Revisa las fechas del reporte.' }

    set({ exporting: format })
    try {
      const file = await reportsService.download(report, buildReportParams(report, filters, null), format)
      await saveFile(file.blob, file.fileName, MIME_TYPES[format])
      set({ exporting: null })
      return { ok: true, truncated: file.truncated, rowsExported: file.rowsExported, rowsTotal: file.rowsTotal }
    } catch (error: unknown) {
      set({ exporting: null })
      return { ok: false, message: await getBlobErrorMessage(error) }
    }
  },

  reset: () => {
    lastRequestId++
    set(initialState())
  },
}))
