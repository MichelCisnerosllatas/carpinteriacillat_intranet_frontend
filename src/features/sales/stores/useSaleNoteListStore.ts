import type { SaleNote } from '../data/note'
import { mapNoteFromApi } from '../lib/notes'
import { saleNotesService } from '../services/sale-notes.service'
import { createPagedListStore } from './createPagedListStore'

/** Listado de notas de crédito y débito. */
export const useSaleNoteListStore = createPagedListStore<SaleNote>(async (filters) => {
  const res = await saleNotesService.getList(filters)
  return { items: res.data.map(mapNoteFromApi), meta: res.meta }
})
