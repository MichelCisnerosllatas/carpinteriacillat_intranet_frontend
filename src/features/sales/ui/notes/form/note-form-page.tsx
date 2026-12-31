import type { NoteCode } from '../../../data/note'
import { NotesBreadcrumb } from '../notes-breadcrumb'
import { NoteForm } from './note-form'

interface NoteFormPageProps {
  code: NoteCode
  /** null = todavía no se eligió la venta. */
  saleId: number | null
  /** Con un id se corrige esa nota. */
  noteId: number | null
}

/** Nueva nota o corregir una existente. */
export function NoteFormPage({ code, saleId, noteId }: NoteFormPageProps) {
  return (
    <>
      <NotesBreadcrumb title={noteId ? 'Corregir nota' : 'Nueva nota'} />
      {/* La key hace que el formulario empiece de cero al cambiar de venta. */}
      <NoteForm key={`${saleId}-${noteId}`} code={code} saleId={saleId} noteId={noteId} />
    </>
  )
}
