import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { MediaSettingsView } from '@/features/media-settings/ui/media-settings-view'

export const metadata: Metadata = { title: 'Configuración de archivos' }

export default function MediaSettingsPage() {
  return (
    <>
      <Header fixed title="Configuración de archivos" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Configuración de archivos</h2>
          <p className="text-[13px] text-muted-foreground">Tamaño máximo y tipos de los videos e imágenes que se pueden subir</p>
        </div>
        <MediaSettingsView />
      </main>
    </>
  )
}
