import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { DEBIT_NOTE } from '@/features/sales/data/note'
import { NotesTable } from '@/features/sales/ui/notes/notes-table'

export const metadata: Metadata = { title: 'Notas de débito' }

export default function DebitNotesPage() {
  return (
    <>
      <Header fixed title="Notas de débito" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Notas de débito</h2>
          <p className="text-muted-foreground">
            Aumentan el importe de una venta aceptada por SUNAT
          </p>
        </div>
        <NotesTable code={DEBIT_NOTE} />
      </main>
    </>
  )
}
