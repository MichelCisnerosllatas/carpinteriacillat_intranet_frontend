import apiClient from '@/shared/api/apiClient'
import { MEDIA_SETTINGS_ENDPOINTS } from './media-settings.endpoint'
import type { MediaSettingGetResponseDto } from '../model/mediasettingget.dto'
import type { MediaSettingPutRequestDto, MediaSettingPutResponseDto } from '../model/mediasettingput.dto'

export const mediaSettingsService = {
  get: async (): Promise<MediaSettingGetResponseDto> => {
    const { data } = await apiClient.get<MediaSettingGetResponseDto>(MEDIA_SETTINGS_ENDPOINTS.v1.get)
    return data
  },

  put: async (param: MediaSettingPutRequestDto): Promise<MediaSettingPutResponseDto> => {
    const { data } = await apiClient.put<MediaSettingPutResponseDto>(MEDIA_SETTINGS_ENDPOINTS.v1.put, param)
    return data
  },
}
