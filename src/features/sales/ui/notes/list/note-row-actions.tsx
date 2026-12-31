'use client'

import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { Eye } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { noteUrl, type SaleNote } from '../../../data/note'
import { useNoteActions } from '../../../hooks/useNoteActions'
import { BillingMenuItems } from '../../billing/billing-menu-items'

/** Menú "..." de una fila del listado de notas. */
export function NoteRowActions({ note, onDone }: { note: SaleNote; onDone: () => void }) {
  const router = useRouter()
  const actions = useNoteActions(note, onDone)

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="data-[state=open]:bg-muted flex h-8 w-8 p-0">
          <DotsHorizontalIcon className="h-4 w-4" />
          <span className="sr-only">Abrir menú</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={() => router.push(noteUrl(note.id))}>
          Ver detalle
          <DropdownMenuShortcut>
            <Eye size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <BillingMenuItems doc={note} actions={actions} showFiles />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
