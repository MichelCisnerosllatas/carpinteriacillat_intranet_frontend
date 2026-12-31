import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { NotesTable } from '@/features/sales/ui/notes/list/notes-table'

export const metadata: Metadata = { title: 'Notas de crédito y débito' }

export default function NotesPage() {
  return (
    <>
      <Header fixed title="Notas de crédito y débito" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Notas de crédito y débito</h2>
          <p className="text-[13px] text-muted-foreground">
            Corrigen una venta aceptada por SUNAT: la de crédito la reduce, la de débito la aumenta
          </p>
        </div>
        <NotesTable />
      </main>
    </>
  )
}
