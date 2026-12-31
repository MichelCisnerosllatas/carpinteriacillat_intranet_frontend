import apiClient from '@/shared/api/apiClient'
import type {
  SaleNoteFormDataResponseDto,
  SaleNoteListRequestDto,
  SaleNoteListResponseDto,
  SaleNotePostRequestDto,
  SaleNotePutRequestDto,
  SaleNoteReasonsResponseDto,
  SaleNoteResponseDto,
} from '../model/salenote.dto'
import type { RecoverFilesResult, VoidPdfLinks } from '../model/sale-api-item.dto'
import { SALE_NOTES_ENDPOINTS } from './sale-notes.endpoint'
import { SUNAT_TIMEOUT } from './sales.service'

/**
 * Notas de crédito y débito. OJO: que una petición responda bien NO significa "aceptada por SUNAT":
 * el resultado está en `data.billing.status`.
 */
export const saleNotesService = {
  getList: async (param: SaleNoteListRequestDto): Promise<SaleNoteListResponseDto> => {
    const params = Object.fromEntries(
      Object.entries(param).filter(([, v]) => v !== undefined && v !== null && v !== '')
    )
    const { data } = await apiClient.get<SaleNoteListResponseDto>(SALE_NOTES_ENDPOINTS.v1.list, {
      params,
    })
    return data
  },

  getById: async (id: number): Promise<SaleNoteResponseDto> => {
    const { data } = await apiClient.get<SaleNoteResponseDto>(SALE_NOTES_ENDPOINTS.v1.byId(id))
    return data
  },

  getReasons: async (): Promise<SaleNoteReasonsResponseDto> => {
    const { data } = await apiClient.get<SaleNoteReasonsResponseDto>(
      SALE_NOTES_ENDPOINTS.v1.reasons
    )
    return data
  },

  getFormData: async (saleId: number): Promise<SaleNoteFormDataResponseDto> => {
    const { data } = await apiClient.get<SaleNoteFormDataResponseDto>(
      SALE_NOTES_ENDPOINTS.v1.formData(saleId)
    )
    return data
  },

  /** Guarda la nota y la envía a SUNAT. */
  post: async (param: SaleNotePostRequestDto): Promise<SaleNoteResponseDto> => {
    const { data } = await apiClient.post<SaleNoteResponseDto>(
      SALE_NOTES_ENDPOINTS.v1.list,
      param,
      SUNAT_TIMEOUT
    )
    return data
  },

  /** Corrige una nota rechazada o no enviada, y la envía. */
  put: async (id: number, param: SaleNotePutRequestDto): Promise<SaleNoteResponseDto> => {
    const { data } = await apiClient.put<SaleNoteResponseDto>(
      SALE_NOTES_ENDPOINTS.v1.byId(id),
      param,
      SUNAT_TIMEOUT
    )
    return data
  },

  /** Volver a enviar a SUNAT. */
  sendBilling: async (id: number): Promise<SaleNoteResponseDto> => {
    const { data } = await apiClient.post<SaleNoteResponseDto>(
      SALE_NOTES_ENDPOINTS.v1.billingSend(id),
      {},
      SUNAT_TIMEOUT
    )
    return data
  },

  /** Pedir a SUNAT la anulación de una nota aceptada. */
  voidBilling: async (id: number, reason: string): Promise<SaleNoteResponseDto> => {
    const { data } = await apiClient.post<SaleNoteResponseDto>(
      SALE_NOTES_ENDPOINTS.v1.billingVoid(id),
      { reason },
      SUNAT_TIMEOUT
    )
    return data
  },

  /** Preguntar el resultado de lo que quedó en proceso. */
  checkBilling: async (id: number): Promise<SaleNoteResponseDto> => {
    const { data } = await apiClient.post<SaleNoteResponseDto>(
      SALE_NOTES_ENDPOINTS.v1.billingCheck(id),
      {},
      SUNAT_TIMEOUT
    )
    return data
  },

  /** Volver a crear los archivos que se hayan borrado. No reenvía nada a SUNAT. */
  recoverFiles: async (id: number): Promise<RecoverFilesResult> => {
    const { data } = await apiClient.post<{ data: RecoverFilesResult }>(
      SALE_NOTES_ENDPOINTS.v1.billingRecoverFiles(id),
      {},
      SUNAT_TIMEOUT
    )
    return data.data
  },

  /** Enlaces de los PDF con la marca "ANULADO". Si no existen, el backend los crea. */
  getVoidPdf: async (id: number): Promise<VoidPdfLinks> => {
    const { data } = await apiClient.post<{ data: VoidPdfLinks }>(
      SALE_NOTES_ENDPOINTS.v1.billingVoidPdf(id),
      {},
      SUNAT_TIMEOUT
    )
    return data.data
  },

  /** Contenido de un documento (solo cuando todavía no tiene enlace directo). */
  getBillingFile: async (id: number, type: string): Promise<Blob> => {
    const { data } = await apiClient.get<Blob>(SALE_NOTES_ENDPOINTS.v1.billingFile(id, type), {
      ...SUNAT_TIMEOUT,
      responseType: 'blob',
    })
    return data
  },
}
