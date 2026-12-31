import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { VideosGrid } from '@/features/videos/ui/list/videos-grid'
import { VideosPrimaryButtons } from '@/features/videos/ui/videos-primary-buttons'

export const metadata: Metadata = { title: 'Banco de videos' }

export default function VideosPage() {
  return (
    <>
      <Header fixed title="Banco de videos" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Banco de videos</h2>
            <p className="text-[13px] text-muted-foreground">Videos de YouTube, Vimeo, Drive, enlaces directos y archivos subidos, listos para usar en los trabajos</p>
          </div>
          <VideosPrimaryButtons />
        </div>
        <VideosGrid />
      </main>
    </>
  )
}
