import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { VideosBreadcrumb } from '@/features/videos/ui/videos-breadcrumb'
import { VideoCreateForm } from '@/features/videos/ui/form/video-create-form'

export const metadata: Metadata = { title: 'Agregar Video' }

export default function VideoCreatePage() {
  return (
    <>
      <Header fixed title="Agregar Video" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <VideosBreadcrumb currentPage="Agregar Video" />
        <VideoCreateForm />
      </main>
    </>
  )
}
