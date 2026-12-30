import apiClient from '@/shared/api/apiClient'
import type {
  SaleDocumentSeriesListResponseDto,
  SaleDocumentSeriesPatchRequestDto,
  SaleDocumentSeriesPostRequestDto,
} from '../model/saledocumentseries.dto'

const BASE = '/v1/intranet/sale-document-series'

export const saleDocumentSeriesService = {
  getList: async (): Promise<SaleDocumentSeriesListResponseDto> => {
    const { data } = await apiClient.get<SaleDocumentSeriesListResponseDto>(BASE)
    return data
  },

  post: async (param: SaleDocumentSeriesPostRequestDto): Promise<void> => {
    await apiClient.post(BASE, param)
  },

  patch: async (id: number, param: SaleDocumentSeriesPatchRequestDto): Promise<void> => {
    await apiClient.patch(`${BASE}/${id}`, param)
  },
}
