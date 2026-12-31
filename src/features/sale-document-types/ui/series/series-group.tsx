'use client'

import type { ReactNode } from 'react'
import { ChevronDown, Pencil, Plus } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/ui/collapsible'
import { IconButton } from '@/shared/ui/icon-button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { getNextCode, type SeriesRow } from '../../lib/series-groups'

interface SeriesGroupProps {
  title: string
  /** Texto corto al lado derecho del título. */
  summary: string
  icon: ReactNode
  rows: SeriesRow[]
  /** true = sección de una sucursal; false = sección de las series generales. */
  isBranch: boolean
  canManage: boolean
  defaultOpen: boolean
  onEdit: (row: SeriesRow) => void
  /** Crear la serie propia de esta sucursal para ese comprobante. */
  onCreate?: (row: SeriesRow) => void
}

/** Sección plegable: los comprobantes de una sucursal (o los generales) con su serie. */
export function SeriesGroup({
  title,
  summary,
  icon,
  rows,
  isBranch,
  canManage,
  defaultOpen,
  onEdit,
  onCreate,
}: SeriesGroupProps) {
  return (
    <Collapsible defaultOpen={defaultOpen} className="overflow-hidden rounded-lg border">
      <CollapsibleTrigger className="group bg-muted/50 hover:bg-muted flex w-full items-center gap-2 px-4 py-3 text-left">
        <span className="text-muted-foreground [&>svg]:size-4">{icon}</span>
        <span className="text-sm font-medium">{title}</span>
        <span className="text-muted-foreground ml-auto text-xs">{summary}</span>
        <ChevronDown className="text-muted-foreground size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>

      <CollapsibleContent className="border-t">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Comprobante</TableHead>
              <TableHead className="text-xs">Serie</TableHead>
              <TableHead className="text-xs">Próximo N°</TableHead>
              <TableHead className="w-36" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <SeriesTableRow
                key={row.item.id}
                row={row}
                isBranch={isBranch}
                canManage={canManage}
                onEdit={onEdit}
                onCreate={onCreate}
              />
            ))}
          </TableBody>
        </Table>
      </CollapsibleContent>
    </Collapsible>
  )
}

type SeriesTableRowProps = Pick<
  SeriesGroupProps,
  'isBranch' | 'canManage' | 'onEdit' | 'onCreate'
> & { row: SeriesRow }

function SeriesTableRow({ row, isBranch, canManage, onEdit, onCreate }: SeriesTableRowProps) {
  const { item } = row
  const isInactive = item.status !== 1
  // En una sucursal, la serie general solo se muestra: se edita en su propia sección.
  const usesGeneral = isBranch && item.is_general

  return (
    <TableRow className={isInactive ? 'text-muted-foreground' : undefined}>
      <TableCell className="text-sm">{item.sale_document_type_name ?? '—'}</TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-medium">{item.series}</span>
          {isBranch && (
            <Badge variant={usesGeneral || isInactive ? 'outline' : 'secondary'} className="text-xs">
              {isInactive ? 'Propia inactiva' : usesGeneral ? 'General' : 'Propia'}
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell className="font-mono text-sm tabular-nums">
        {isInactive ? '—' : getNextCode(item)}
      </TableCell>
      <TableCell className="text-right">
        {canManage &&
          (usesGeneral ? (
            <Button size="sm" variant="ghost" onClick={() => onCreate?.(row)}>
              <Plus className="size-4" />
              Serie propia
            </Button>
          ) : (
            <IconButton
              label={`Editar serie ${item.series}`}
              icon={<Pencil />}
              variant="ghost"
              className="size-8"
              onClick={() => onEdit(row)}
            />
          ))}
      </TableCell>
    </TableRow>
  )
}
