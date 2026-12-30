import { NOTE_KINDS, type NoteCode } from '../../data/note'
import { NoteForm } from './note-form'
import { NoteSalePicker } from './note-sale-picker'
import { NotesBreadcrumb } from './notes-breadcrumb'

interface NoteFormPageProps {
  code: NoteCode
  /** null = todavía no se eligió la venta. */
  saleId: number | null
  /** Con un id se corrige esa nota. */
  noteId: number | null
}

/** Nueva nota (elegir venta → formulario) o corregir una existente. */
export function NoteFormPage({ code, saleId, noteId }: NoteFormPageProps) {
  const { label, plural, url } = NOTE_KINDS[code]
  const title = noteId ? 'Corregir nota' : `Nueva ${label.toLowerCase()}`

  return (
    <>
      <NotesBreadcrumb title={title} listLabel={plural} listUrl={url} />
      {saleId || noteId ? (
        <NoteForm key={`${code}-${saleId}-${noteId}`} code={code} saleId={saleId} noteId={noteId} />
      ) : (
        <NoteSalePicker code={code} />
      )}
    </>
  )
}
