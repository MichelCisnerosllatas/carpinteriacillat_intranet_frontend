import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { VideosBreadcrumb } from '@/features/videos/ui/videos-breadcrumb'
import { VideoDetail } from '@/features/videos/ui/detail/video-detail'

export const metadata: Metadata = { title: 'Detalle de Video' }

export default async function VideoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <>
      <Header fixed title="Detalle de Video" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <VideosBreadcrumb currentPage="Detalle" />
        <VideoDetail id={id} />
      </main>
    </>
  )
}
