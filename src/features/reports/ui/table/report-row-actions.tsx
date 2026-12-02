'use client'

import { ChevronDown, ChevronRight, Eye } from 'lucide-react'
import { IconButton } from '@/shared/ui/icon-button'
import { IconLinkButton } from '@/shared/ui/icon-link-button'
import { getRowHref, getRowLinkLabel } from '../../lib/report-links'
import type { ReportRowDto } from '../../model/report.dto'

type Props = {
  row: ReportRowDto
  /** true si la fila se puede expandir (has_detail + permiso detail + id numérico). */
  canExpand: boolean
  isOpen: boolean
  onToggle: () => void
}

// Botones solo ícono de una fila: ▸/▾ expande el detalle y 👁 abre el registro en su módulo.
export function ReportRowActions({ row, canExpand, isOpen, onToggle }: Props) {
  const href = getRowHref(row.link)

  return (
    <div className='flex items-center gap-0.5'>
      {canExpand && (
        <IconButton
          label={isOpen ? 'Ocultar detalle' : 'Ver detalle'}
          icon={isOpen ? <ChevronDown /> : <ChevronRight />}
          variant='ghost'
          className='size-8'
          aria-expanded={isOpen}
          onClick={onToggle}
        />
      )}
      {href && <IconLinkButton href={href} label={getRowLinkLabel(row.link)} icon={<Eye />} className='size-8' />}
    </div>
  )
}
