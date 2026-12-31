import apiClient from '@/shared/api/apiClient'
import { SALES_ENDPOINTS } from './sales.endpoint'
import type {
  SaleListRequestDto,
  SaleJoinListResponseDto,
  SaleGetByIdResponseDto,
} from '../model/saleget.dto'
import type { SalePostRequestDto, SalePostResponseDto } from '../model/salepost.dto'
import type { SalePutRequestDto, SalePutResponseDto } from '../model/saleput.dto'
import type {
  SaleFullPostRequestDto,
  SaleFullPutRequestDto,
  SaleFullResponseDto,
} from '../model/salefull.dto'
import type { RecoverFilesResult, VoidBatchResult, VoidPdfLinks } from '../model/sale-api-item.dto'
import type { SaleFormDataResponseDto } from '../model/saleformdata.dto'

// SUNAT puede tardar hasta 95 segundos en responder. Con el tiempo normal (40 s) la pantalla diría
// "error" con la venta ya guardada, y el usuario la registraría dos veces.
export const SUNAT_TIMEOUT = { timeout: 120_000 }

// Sales NO tiene motor de PDF — a diferencia de proformas.service.ts, no hay viewPdf/downloadPdf/
// getPreviewStylePdf ni timeouts especiales para regeneración de documentos.
export const salesService = {
  // Tabla principal y detalle: usa el endpoint -join (cliente, tipo de comprobante y detalles/pagos).
  getList: async (param: SaleListRequestDto): Promise<SaleJoinListResponseDto> => {
    const params = Object.fromEntries(
      Object.entries(param).filter(([, v]) => v !== undefined && v !== null && v !== '')
    )
    const { data } = await apiClient.get<SaleJoinListResponseDto>(SALES_ENDPOINTS.v1.getJoin, {
      params,
    })
    return data
  },

  getById: async (id: number): Promise<SaleGetByIdResponseDto> => {
    const { data } = await apiClient.get<SaleGetByIdResponseDto>(
      `${SALES_ENDPOINTS.v1.getJoin}/${id}`
    )
    return data
  },

  post: async (param: SalePostRequestDto): Promise<SalePostResponseDto> => {
    const { data } = await apiClient.post<SalePostResponseDto>(SALES_ENDPOINTS.v1.post, param)
    return data
  },

  put: async (id: number, param: SalePutRequestDto): Promise<SalePutResponseDto> => {
    const { data } = await apiClient.put<SalePutResponseDto>(SALES_ENDPOINTS.v1.put(id), param)
    return data
  },

  patch: async (id: number, param: Partial<SalePutRequestDto>): Promise<SalePutResponseDto> => {
    const { data } = await apiClient.patch<SalePutResponseDto>(SALES_ENDPOINTS.v1.patch(id), param, SUNAT_TIMEOUT)
    return data
  },

  // Tipos de comprobante, IGV vigente, monedas y métodos de pago para "Realizar venta".
  getFormData: async (): Promise<SaleFormDataResponseDto> => {
    const { data } = await apiClient.get<SaleFormDataResponseDto>(SALES_ENDPOINTS.v1.formData)
    return data
  },

  // Crea la venta completa (cabecera + líneas + pagos) en una sola transacción.
  postFull: async (param: SaleFullPostRequestDto): Promise<SaleFullResponseDto> => {
    const { data } = await apiClient.post<SaleFullResponseDto>(SALES_ENDPOINTS.v1.postFull, param, SUNAT_TIMEOUT)
    return data
  },

  // Edita una venta GUARDADA completa (cabecera + sincroniza líneas).
  putFull: async (id: number, param: SaleFullPutRequestDto): Promise<SaleFullResponseDto> => {
    const { data } = await apiClient.put<SaleFullResponseDto>(SALES_ENDPOINTS.v1.putFull(id), param, SUNAT_TIMEOUT)
    return data
  },

  // ─── Facturación electrónica (SUNAT) ───
  // Todas devuelven la venta actualizada. OJO: que respondan bien NO significa "aceptado": el
  // resultado está en `data.billing.status`.

  /** Enviar o reenviar a SUNAT. */
  sendBilling: async (id: number): Promise<SaleGetByIdResponseDto> => {
    const { data } = await apiClient.post<SaleGetByIdResponseDto>(
      SALES_ENDPOINTS.v1.billingSend(id),
      {},
      SUNAT_TIMEOUT
    )
    return data
  },

  /** Un comprobante rechazado vuelve a Guardada, con otro número. */
  correctBilling: async (id: number): Promise<SaleGetByIdResponseDto> => {
    const { data } = await apiClient.post<SaleGetByIdResponseDto>(
      SALES_ENDPOINTS.v1.billingCorrect(id)
    )
    return data
  },

  /** Pedir a SUNAT la anulación de un comprobante aceptado. */
  voidBilling: async (id: number, reason: string): Promise<SaleGetByIdResponseDto> => {
    const { data } = await apiClient.post<SaleGetByIdResponseDto>(
      SALES_ENDPOINTS.v1.billingVoid(id),
      { reason },
      SUNAT_TIMEOUT
    )
    return data
  },

  /** Anular varias boletas a la vez (las facturas no). Si una no se puede, no se envía ninguna. */
  voidBatch: async (ids: number[], reason: string): Promise<VoidBatchResult> => {
    const { data } = await apiClient.post<{ data: VoidBatchResult }>(
      SALES_ENDPOINTS.v1.billingVoidBatch,
      { ids, reason },
      SUNAT_TIMEOUT
    )
    return data.data
  },

  /** Preguntar el resultado de lo que quedó en proceso. */
  checkBilling: async (id: number): Promise<SaleGetByIdResponseDto> => {
    const { data } = await apiClient.post<SaleGetByIdResponseDto>(
      SALES_ENDPOINTS.v1.billingCheck(id),
      {},
      SUNAT_TIMEOUT
    )
    return data
  },

  /** Volver a crear los archivos que se hayan borrado. No reenvía nada a SUNAT. */
  recoverFiles: async (id: number): Promise<RecoverFilesResult> => {
    const { data } = await apiClient.post<{ data: RecoverFilesResult }>(
      SALES_ENDPOINTS.v1.billingRecoverFiles(id),
      {},
      SUNAT_TIMEOUT
    )
    return data.data
  },

  /** Enlaces de los PDF con la marca "ANULADO". Si no existen, el backend los crea. */
  getVoidPdf: async (id: number): Promise<VoidPdfLinks> => {
    const { data } = await apiClient.post<{ data: VoidPdfLinks }>(
      SALES_ENDPOINTS.v1.billingVoidPdf(id),
      {},
      SUNAT_TIMEOUT
    )
    return data.data
  },

  /** Contenido de un documento (solo cuando todavía no tiene enlace directo). */
  getBillingFile: async (id: number, type: string): Promise<Blob> => {
    const { data } = await apiClient.get<Blob>(SALES_ENDPOINTS.v1.billingFile(id, type), {
      ...SUNAT_TIMEOUT,
      responseType: 'blob',
    })
    return data
  },

  delete: async (id: number): Promise<boolean> => {
    const { data } = await apiClient.delete(SALES_ENDPOINTS.v1.delete(id))
    return data.success
  },
}
