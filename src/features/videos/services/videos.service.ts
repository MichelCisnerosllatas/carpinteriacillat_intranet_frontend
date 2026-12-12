import apiClient from '@/shared/api/apiClient'
import { VIDEOS_ENDPOINTS } from './videos.endpoint'
import type { VideoListRequestDto, VideoListResponseDto, VideoGetByIdResponseDto } from '../model/videoget.dto'
import type { VideoPostRequestDto, VideoPostResponseDto, VideoUploadOptions } from '../model/videopost.dto'
import type { VideoPutRequestDto, VideoPutResponseDto } from '../model/videoput.dto'

/**
 * Timeout SOLO para la subida de un archivo de video (el resto usa los 40 s de apiClient).
 * 2 horas: un video de cientos de MB con una conexión lenta puede tardar bastante.
 */
const VIDEO_UPLOAD_TIMEOUT_MS = 2 * 60 * 60 * 1000

const buildFormData = (request: VideoPostRequestDto): FormData => {
  const formData = new FormData()
  if (request.video_file) formData.append('video_file', request.video_file)
  else if (request.video_url) formData.append('video_url', request.video_url.trim())

  if (request.video_name?.trim()) formData.append('video_name', request.video_name.trim())
  if (request.video_title?.trim()) formData.append('video_title', request.video_title.trim())
  if (request.video_description?.trim()) formData.append('video_description', request.video_description.trim())
  if (request.id_image != null) formData.append('id_image', String(request.id_image))
  if (request.video_state != null) formData.append('video_state', String(request.video_state))
  if (request.video_file && request.folder?.trim()) formData.append('folder', request.folder.trim())
  return formData
}

export const videosService = {
  getList: async (param: VideoListRequestDto): Promise<VideoListResponseDto> => {
    const params = Object.fromEntries(
      Object.entries(param).filter(([, v]) => v !== undefined && v !== null && v !== '')
    )
    const { data } = await apiClient.get<VideoListResponseDto>(VIDEOS_ENDPOINTS.v1.get, { params })
    return data
  },

  /** Para el selector «Elegir del banco»: una página con búsqueda. */
  getForSelect: async (param: Pick<VideoListRequestDto, 'search' | 'page' | 'state'> = {}): Promise<VideoListResponseDto> => {
    return videosService.getList({ page: 1, per_page: 24, ...param })
  },

  getById: async (id: number): Promise<VideoGetByIdResponseDto> => {
    const { data } = await apiClient.get<VideoGetByIdResponseDto>(VIDEOS_ENDPOINTS.v1.getById(id))
    return data
  },

  /**
   * Crea un video (link o archivo) — multipart/form-data. Con archivo: informa el progreso y usa
   * un timeout amplio solo para esta petición; se puede cancelar con `signal`.
   */
  post: async (request: VideoPostRequestDto, options: VideoUploadOptions = {}): Promise<VideoPostResponseDto> => {
    const isFile = Boolean(request.video_file)
    const { data } = await apiClient.post<VideoPostResponseDto>(VIDEOS_ENDPOINTS.v1.post, buildFormData(request), {
      headers: { 'Content-Type': 'multipart/form-data' },
      signal: options.signal,
      ...(isFile ? {
        timeout: VIDEO_UPLOAD_TIMEOUT_MS,
        onUploadProgress: (e) => {
          if (!options.onProgress) return
          const total = e.total ?? request.video_file?.size ?? 0
          if (total > 0) options.onProgress(Math.min(100, Math.round((e.loaded / total) * 100)))
        },
      } : {}),
    })
    return data
  },

  put: async (id: number, param: VideoPutRequestDto): Promise<VideoPutResponseDto> => {
    const { data } = await apiClient.put<VideoPutResponseDto>(VIDEOS_ENDPOINTS.v1.put(id), param)
    return data
  },

  patch: async (id: number, param: Partial<VideoPutRequestDto>): Promise<VideoPutResponseDto> => {
    const { data } = await apiClient.patch<VideoPutResponseDto>(VIDEOS_ENDPOINTS.v1.patch(id), param)
    return data
  },

  delete: async (id: number): Promise<boolean> => {
    const { data } = await apiClient.delete(VIDEOS_ENDPOINTS.v1.delete(id))
    return data.success
  },
}
