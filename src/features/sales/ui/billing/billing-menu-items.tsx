'use client'

import { Ban, FileMinus2, FilePlus2, FileText, PencilLine, SearchCheck, Send } from 'lucide-react'
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/shared/ui/dropdown-menu'
import type { BillingDocument } from '../../data/billing'
import { CREDIT_NOTE, DEBIT_NOTE, type NoteCode } from '../../data/note'
import type { useBillingActions } from '../../hooks/useBillingActions'
import { BILLING_FILES, openBillingFile } from '../../lib/billing'

interface BillingMenuItemsProps {
  doc: BillingDocument
  actions: ReturnType<typeof useBillingActions> & {
    corregir: () => void
    /** Solo las ventas. */
    crearNota?: (code: NoteCode) => void
  }
  /** Agregar el submenú con PDF, XML y CDR. */
  showFiles?: boolean
}

/** Opciones de SUNAT dentro del menú "..." de una venta o una nota. */
export function BillingMenuItems({ doc, actions, showFiles = false }: BillingMenuItemsProps) {
  const hasFiles = showFiles && doc.billing.files !== null
  if (!actions.hasActions && !hasFiles) return null

  return (
    <>
      <DropdownMenuSeparator />
      {actions.canSend && (
        <DropdownMenuItem onClick={() => void actions.enviar()}>
          {doc.billing.status === 'no_enviado' ? 'Enviar a SUNAT' : 'Reenviar a SUNAT'}
          <DropdownMenuShortcut>
            <Send size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      )}
      {actions.canCorrect && (
        <DropdownMenuItem onClick={() => actions.corregir()}>
          Corregir
          <DropdownMenuShortcut>
            <PencilLine size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      )}
      {actions.canCheck && (
        <DropdownMenuItem onClick={() => void actions.consultar()}>
          Consultar en SUNAT
          <DropdownMenuShortcut>
            <SearchCheck size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      )}
      {hasFiles && (
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            Documentos SUNAT
            <DropdownMenuShortcut>
              <FileText size={16} />
            </DropdownMenuShortcut>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {BILLING_FILES.map((file) => (
              <DropdownMenuItem key={file.key} onClick={() => void openBillingFile(doc, file.key)}>
                {file.description}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      )}
      {actions.canCreateNote && (
        <>
          <DropdownMenuItem onClick={() => actions.crearNota?.(CREDIT_NOTE)}>
            {doc.billing.voidExpired ? 'Crear nota de crédito' : 'Nota de crédito'}
            <DropdownMenuShortcut>
              <FileMinus2 size={16} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => actions.crearNota?.(DEBIT_NOTE)}>
            Nota de débito
            <DropdownMenuShortcut>
              <FilePlus2 size={16} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        </>
      )}
      {actions.canVoid && (
        <DropdownMenuItem onClick={() => void actions.anular()} className="text-red-500!">
          Anular en SUNAT
          <DropdownMenuShortcut>
            <Ban size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      )}
    </>
  )
}
