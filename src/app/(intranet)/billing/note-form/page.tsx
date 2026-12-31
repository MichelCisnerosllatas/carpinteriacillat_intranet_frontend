import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { CREDIT_NOTE, DEBIT_NOTE } from '@/features/sales/data/note'
import { NoteFormPage } from '@/features/sales/ui/notes/form/note-form-page'

export const metadata: Metadata = { title: 'Nota de crédito o débito' }

// Direcciones (ver features/sales/data/note.ts):
//   ?type=07           → nota de crédito nueva, la venta se elige en el formulario
//   ?type=08&sale=5    → nota de débito de la venta 5
//   ?type=07&note=3    → corregir la nota 3
interface PageProps {
  searchParams: Promise<{ type?: string; sale?: string; note?: string }>
}

export default async function NoteFormRoute({ searchParams }: PageProps) {
  const { type, sale, note } = await searchParams

  return (
    <>
      <Header fixed title="Nota de crédito o débito" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <NoteFormPage
          code={type === DEBIT_NOTE ? DEBIT_NOTE : CREDIT_NOTE}
          saleId={Number(sale) || null}
          noteId={Number(note) || null}
        />
      </main>
    </>
  )
}
