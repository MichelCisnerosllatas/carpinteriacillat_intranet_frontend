import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { ModuleDownloadIndicator } from '@/widgets/header/module-download-indicator'
import { StorageFoldersPage } from '@/features/storage-folders'

export const metadata: Metadata = { title: 'Carpetas y archivos' }

export default function StorageFoldersRoute() {
  return (
    <>
      <Header fixed title="Carpetas y archivos">
        <ModuleDownloadIndicator route="/storage/folders" />
      </Header>
      <StorageFoldersPage />
    </>
  )
}
