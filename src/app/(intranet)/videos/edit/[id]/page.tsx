import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { VideosBreadcrumb } from '@/features/videos/ui/videos-breadcrumb'
import { VideoEditForm } from '@/features/videos/ui/form/video-edit-form'

export const metadata: Metadata = { title: 'Editar Video' }

export default async function VideoEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <>
      <Header fixed title="Editar Video" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <VideosBreadcrumb currentPage="Editar Video" />
        <VideoEditForm id={id} />
      </main>
    </>
  )
}
