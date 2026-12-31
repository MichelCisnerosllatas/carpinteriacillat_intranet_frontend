import apiClient from '@/shared/api/apiClient'
import { SERVER_FOLDERS_ENDPOINTS, STORAGE_FOLDERS_ENDPOINTS } from './storage-folders.endpoint'
import type {
  StorageFolderListRequestDto,
  StorageFolderListResponseDto,
  StorageFolderTreeRequestDto,
  StorageFolderTreeResponseDto,
} from '../model/storagefolder.get.dto'
import type {
  StorageFolderPostRequestDto,
  StorageFolderPostResponseDto,
} from '../model/storagefolder.post.dto'
import type {
  StorageFolderPatchRequestDto,
  StorageFolderPatchResponseDto,
  StorageFolderMoveRequestDto,
  StorageFolderDeleteRequestDto,
  StorageFolderDeleteResponseDto,
} from '../model/storagefolder.patch.dto'

const clean = (params: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))

const createFoldersService = (endpoints: typeof STORAGE_FOLDERS_ENDPOINTS) => ({
  getList: async (params: StorageFolderListRequestDto = {}): Promise<StorageFolderListResponseDto> => {
    const { data } = await apiClient.get<StorageFolderListResponseDto>(
      endpoints.v1.get,
      { params: clean(params as Record<string, unknown>) }
    )
    return data
  },

  getAll: async (params: StorageFolderTreeRequestDto = {}): Promise<StorageFolderTreeResponseDto> => {
    const { data } = await apiClient.get<StorageFolderTreeResponseDto>(
      endpoints.v1.all,
      { params: clean(params as Record<string, unknown>) }
    )
    return data
  },

  create: async (payload: StorageFolderPostRequestDto): Promise<StorageFolderPostResponseDto> => {
    const { data } = await apiClient.post<StorageFolderPostResponseDto>(
      endpoints.v1.post,
      payload
    )
    return data
  },

  rename: async (payload: StorageFolderPatchRequestDto): Promise<StorageFolderPatchResponseDto> => {
    const { data } = await apiClient.patch<StorageFolderPatchResponseDto>(
      endpoints.v1.patch,
      payload
    )
    return data
  },

  move: async (payload: StorageFolderMoveRequestDto): Promise<StorageFolderPatchResponseDto> => {
    const { data } = await apiClient.patch<StorageFolderPatchResponseDto>(
      endpoints.v1.patch,
      payload
    )
    return data
  },

  delete: async (payload: StorageFolderDeleteRequestDto): Promise<StorageFolderDeleteResponseDto> => {
    const { data } = await apiClient.delete<StorageFolderDeleteResponseDto>(
      endpoints.v1.delete,
      { data: payload }
    )
    return data
  },
})

export const storageFoldersService = createFoldersService(STORAGE_FOLDERS_ENDPOINTS)
export const serverFoldersService = createFoldersService(SERVER_FOLDERS_ENDPOINTS)
