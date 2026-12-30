import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { CREDIT_NOTE } from '@/features/sales/data/note'
import { NotesTable } from '@/features/sales/ui/notes/notes-table'

export const metadata: Metadata = { title: 'Notas de crédito' }

export default function CreditNotesPage() {
  return (
    <>
      <Header fixed title="Notas de crédito" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Notas de crédito</h2>
          <p className="text-muted-foreground">
            Reducen o dejan sin efecto una venta aceptada por SUNAT
          </p>
        </div>
        <NotesTable code={CREDIT_NOTE} />
      </main>
    </>
  )
}
