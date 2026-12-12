'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { VideoPlayer } from '@/features/videos/ui/player/video-player'
import type { VideoRef } from '@/features/videos/data/schema'

interface VideoPreviewDialogProps {
  video: { name: string; ref: VideoRef } | null
  onClose: () => void
}

/** Ver un video del trabajo sin salir del formulario. */
export function VideoPreviewDialog({ video, onClose }: VideoPreviewDialogProps) {
  return (
    <Dialog open={video != null} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader><DialogTitle className="line-clamp-1">{video?.name ?? 'Video'}</DialogTitle></DialogHeader>
        {video && <VideoPlayer key={video.name} video={video.ref} title={video.name} />}
      </DialogContent>
    </Dialog>
  )
}
