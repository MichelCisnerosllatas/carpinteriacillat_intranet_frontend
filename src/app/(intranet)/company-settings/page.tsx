import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { CompanySettingView } from '@/features/company/settings/ui/company-setting-view'

export const metadata: Metadata = { title: 'Datos generales' }

export default function CompanySettingsPage() {
  return (
    <>
      <Header fixed title="Datos generales de la empresa" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <CompanySettingView />
      </main>
    </>
  )
}
