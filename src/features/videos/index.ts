// Stores
export { useVideoListStore, mapVideoFromApi } from './stores/useVideoListStore'
export { useVideoFormStore } from './stores/useVideoFormStore'
export { useVideoDeleteStore } from './stores/useVideoDeleteStore'
export { useVideoSelectStore } from './stores/useVideoSelectStore'

// Servicio
export { videosService } from './services/videos.service'
export { VIDEOS_ENDPOINTS } from './services/videos.endpoint'

// Lib (detección de links y reproducción — contrato de videos §2 y §3)
export { parseVideoLink, type ParsedVideoLink } from './lib/parse-video-link'
export { resolveVideoPlayer, resolveVideoThumbnail, resolveVideoOpenUrl, type VideoPlayerConfig } from './lib/resolve-video-player'
export { toVideoRef, getVideoDisplayName, formatDuration } from './lib/video-ref'

// UI
export { VideosGrid } from './ui/list/videos-grid'
export { VideoCreateForm } from './ui/form/video-create-form'
export { VideoEditForm } from './ui/form/video-edit-form'
export { VideoDetail } from './ui/detail/video-detail'
export { VideoPlayer } from './ui/player/video-player'
export { VideoThumbnail } from './ui/player/video-thumbnail'
export { VideoSourceBadge } from './ui/player/video-source-badge'
export { VideoBankPicker } from './ui/picker/video-bank-picker'
export { AddVideosDialog } from './ui/picker/add-videos-dialog/add-videos-dialog'
export { VideoQuickLinkForm } from './ui/quick/video-quick-link-form'
export { VideoQuickUploadForm } from './ui/quick/video-quick-upload-form'
export { VideosBreadcrumb } from './ui/videos-breadcrumb'
export { VideosPrimaryButtons } from './ui/videos-primary-buttons'
export { VideosError } from './ui/videos-error'

// Datos y tipos
export {
  VIDEO_SOURCES, VIDEO_SOURCE_VALUES, VIDEO_STATES, getVideoSourceOption, getVideoStateOption,
  DRIVE_WARNING, INVALID_VIDEO_LINK_MESSAGE,
} from './data/data'
export { videoSourceSchema, videoRefSchema } from './data/schema'
export type { Video, VideoRef } from './data/schema'
export type { VideoApiItem, VideoSource, VideoPosterApi, VideoListRequestDto, VideoListResponseDto } from './model/videoget.dto'
