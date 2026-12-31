import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { ModuleDownloadIndicator } from '@/widgets/header/module-download-indicator'
import { HardDrive } from 'lucide-react'
import {
  StorageGallery,
} from '@/features/images_storage/ui/gallery/storage-gallery/storage-gallery'

export const metadata: Metadata = { title: 'Explorador de imágenes' }

export default function ImageStoragePage() {
  return (
    <>
      <Header fixed title="Explorador de imágenes">
        <ModuleDownloadIndicator route="/images/storage" />
      </Header>
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <HardDrive className="size-6" />
            Imagenes
          </h2>
          <p className="text-sm text-muted-foreground">
            Gestión de imagenes almacenadas en el servidor          
          </p>
        </div>
        <StorageGallery />
      </main>
    </>
  )
}
