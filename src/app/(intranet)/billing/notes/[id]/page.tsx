import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { NoteDetail } from '@/features/sales/ui/notes/detail/note-detail'

export const metadata: Metadata = { title: 'Detalle de la nota' }

export default async function NoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <>
      <Header fixed title="Detalle de la nota" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <NoteDetail id={Number(id)} />
      </main>
    </>
  )
}
