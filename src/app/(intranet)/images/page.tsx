import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { ModuleDownloadIndicator } from '@/widgets/header/module-download-indicator'
import { ImagesGrid } from '@/features/images/ui/list/images-grid'
import { ImagesHeaderActions } from '@/features/images/ui/list/images-header-actions'

export const metadata: Metadata = { title: 'Banco de imágenes' }

export default function ImagesPage() {
  return (
    <>
      <Header fixed title="Banco de imágenes">
        <ModuleDownloadIndicator route="/images" />
      </Header>
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Banco de imágenes</h2>
            <p className="text-[13px] text-muted-foreground">Gestiona las imágenes registradas en el sistema</p>
          </div>
          <ImagesHeaderActions />
        </div>
        <ImagesGrid />
      </main>
    </>
  )
}
