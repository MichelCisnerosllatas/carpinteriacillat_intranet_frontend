import apiClient from '@/shared/api/apiClient'
import { buildImageUrl } from '@/shared/lib/images/buildImageUrl'
import { SERVER_FILES_ENDPOINTS, STORAGE_FILES_ENDPOINTS } from './storage-files.endpoint'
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

/** Los privados y los de facturación llegan sin `url`: se abren con downloadBlob. */
const resolveServerFileUrl = (item: StorageFileItem): StorageFileItem => ({
  ...item,
  url: buildImageUrl(item.url) ?? '',
})

const createFilesService = (
  endpoints: typeof STORAGE_FILES_ENDPOINTS,
  resolveUrl: (item: StorageFileItem) => StorageFileItem,
) => ({
  getList: async (params: StorageFileListRequestDto = {}): Promise<StorageFileListResponseDto> => {
    const { data } = await apiClient.get<StorageFileListResponseDto>(
      endpoints.v1.get,
      { params: clean(params as Record<string, unknown>) }
    )
    return { ...data, data: (data.data ?? []).map(resolveUrl) }
  },

  upload: async (formData: FormData, signal?: AbortSignal): Promise<StorageFilePostResponseDto> => {
    const { data } = await apiClient.post<StorageFilePostResponseDto>(
      endpoints.v1.post,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' }, signal }
    )
    return data.data ? { ...data, data: resolveUrl(data.data) } : data
  },

  rename: async (payload: StorageFilePatchRequestDto): Promise<StorageFilePatchResponseDto> => {
    const { data } = await apiClient.patch<StorageFilePatchResponseDto>(
      endpoints.v1.patch,
      payload
    )
    return data.data ? { ...data, data: resolveUrl(data.data) } : data
  },

  deleteFile: async (payload: StorageFileDeleteRequestDto): Promise<StorageFileDeleteResponseDto> => {
    const { data } = await apiClient.delete<StorageFileDeleteResponseDto>(
      endpoints.v1.delete,
      { data: payload }
    )
    return data
  },

  // inline va como 1: en la URL, `true` llega como texto y el backend lo rechaza
  downloadBlob: async (pathEncoded: string, inline = false): Promise<Blob> => {
    const { data } = await apiClient.get(
      endpoints.v1.download,
      { params: { path_encoded: pathEncoded, ...(inline ? { inline: 1 } : {}) }, responseType: 'blob' }
    )
    return data as Blob
  },
})

export const storageFilesService = createFilesService(STORAGE_FILES_ENDPOINTS, resolveFileUrl)
export const serverFilesService = createFilesService(SERVER_FILES_ENDPOINTS, resolveServerFileUrl)
