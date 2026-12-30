'use client'

import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import type { NoteCode } from '../../data/note'
import type { Sale } from '../../data/schema'
import type { NoteLine } from '../../lib/notes'
import { NoteLineRow } from './note-line-row'

interface NoteLinesTableProps {
  lines: NoteLine[]
  sale: Sale
  code: NoteCode
  /** true = la nota va por el total: las líneas no se cambian. */
  locked: boolean
  onChange: (key: string, changes: Partial<NoteLine>) => void
  onRemove: (key: string) => void
}

/** Líneas de la nota: los productos de la venta y las que se agregan a mano. */
export function NoteLinesTable({
  lines,
  sale,
  code,
  locked,
  onChange,
  onRemove,
}: NoteLinesTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[44px]" />
            <TableHead className="min-w-[220px]">Descripción</TableHead>
            <TableHead className="w-[110px]">Cantidad</TableHead>
            <TableHead className="w-[150px]">Valor unit. sin IGV</TableHead>
            <TableHead className="w-[120px] text-right">Total con IGV</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map((line) => (
            <NoteLineRow
              key={line.key}
              line={line}
              sale={sale}
              code={code}
              locked={locked}
              onChange={(changes) => onChange(line.key, changes)}
              onRemove={() => onRemove(line.key)}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
