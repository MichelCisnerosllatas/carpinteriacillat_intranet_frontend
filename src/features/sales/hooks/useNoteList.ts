// src/features/sales/hooks/useNoteList.ts
'use client'

import { useCallback } from 'react'
import type { NoteCode, SaleNote } from '../data/note'
import { mapNoteFromApi } from '../lib/notes'
import { saleNotesService } from '../services/sale-notes.service'
import { usePagedList, type PagedFilters } from './usePagedList'

/** Notas de crédito ('07') o de débito ('08'). */
export function useNoteList(code: NoteCode) {
  const loadPage = useCallback(
    async (filters: PagedFilters) => {
      const res = await saleNotesService.getList({ ...filters, document_code: code })
      return { items: res.data.map(mapNoteFromApi), meta: res.meta }
    },
    [code]
  )

  return usePagedList<SaleNote>(loadPage)
}
