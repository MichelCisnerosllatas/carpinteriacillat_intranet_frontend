import apiClient from '@/shared/api/apiClient'
import { buildImageUrl } from '@/shared/lib/images/buildImageUrl'
import { STORAGE_FILES_ENDPOINTS } from './storage-files.endpoint'
import type {
  StorageFileItem,
  StorageFileListRequestDto,
  StorageFileListResponseDto,
} from '../model/storagefile.get.dto'
import type { StorageFilePostResponseDto } from '../model/storagefile.post.dto'
import type {
  StorageFilePatchRequestDto,
  StorageFilePatchResponseDto,
  StorageFileDeleteRequestDto,
  StorageFileDeleteResponseDto,
} from '../model/storagefile.patch.dto'

const clean = (params: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))

/**
 * La API manda `url` como ruta relativa del storage ("images/x.jpg"); aquí se convierte en URL
 * cargable (`NEXT_PUBLIC_IMAGE_URL` + ruta) para img, lightbox, window.open y descargas. Si ya
 * llega absoluta se deja igual.
 */
const resolveFileUrl = (item: StorageFileItem): StorageFileItem => ({
  ...item,
  url: buildImageUrl(item.url) ?? buildImageUrl(item.path) ?? '',
})

export const storageFilesService = {
  getList: async (params: StorageFileListRequestDto = {}): Promise<StorageFileListResponseDto> => {
    const { data } = await apiClient.get<StorageFileListResponseDto>(
      STORAGE_FILES_ENDPOINTS.v1.get,
      { params: clean(params as Record<string, unknown>) }
    )
    return { ...data, data: (data.data ?? []).map(resolveFileUrl) }
  },

  upload: async (formData: FormData, signal?: AbortSignal): Promise<StorageFilePostResponseDto> => {
    const { data } = await apiClient.post<StorageFilePostResponseDto>(
      STORAGE_FILES_ENDPOINTS.v1.post,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' }, signal }
    )
    return data.data ? { ...data, data: resolveFileUrl(data.data) } : data
  },

  rename: async (payload: StorageFilePatchRequestDto): Promise<StorageFilePatchResponseDto> => {
    const { data } = await apiClient.patch<StorageFilePatchResponseDto>(
      STORAGE_FILES_ENDPOINTS.v1.patch,
      payload
    )
    return data.data ? { ...data, data: resolveFileUrl(data.data) } : data
  },

  deleteFile: async (payload: StorageFileDeleteRequestDto): Promise<StorageFileDeleteResponseDto> => {
    const { data } = await apiClient.delete<StorageFileDeleteResponseDto>(
      STORAGE_FILES_ENDPOINTS.v1.delete,
      { data: payload }
    )
    return data
  },

  downloadBlob: async (pathEncoded: string, inline = false): Promise<Blob> => {
    const { data } = await apiClient.get(
      STORAGE_FILES_ENDPOINTS.v1.download,
      { params: { path_encoded: pathEncoded, ...(inline ? { inline: true } : {}) }, responseType: 'blob' }
    )
    return data as Blob
  },
}
