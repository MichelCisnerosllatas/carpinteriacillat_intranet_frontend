'use client'

import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import type { NoteCode, NoteReason } from '../../../data/note'
import type { Sale } from '../../../data/schema'
import type { NoteLine } from '../../../lib/notes'
import { NoteLineRow } from './note-line-row'

interface NoteLinesTableProps {
  lines: NoteLine[]
  sale: Sale
  code: NoteCode
  reason: NoteReason
  showErrors: boolean
  onChange: (key: string, changes: Partial<NoteLine>) => void
}

/** Productos de la venta para marcar cuáles se ajustan. Las columnas dependen del motivo. */
export function NoteLinesTable({
  lines,
  sale,
  code,
  reason,
  showErrors,
  onChange,
}: NoteLinesTableProps) {
  const { kind } = reason

  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[64px] text-center">Incluir</TableHead>
            <TableHead className="min-w-[200px]">
              {kind === 'description' ? 'Dice' : 'Producto'}
            </TableHead>
            {kind === 'description' ? (
              <TableHead className="min-w-[240px]">Debe decir</TableHead>
            ) : (
              <>
                <TableHead className="w-[130px]">
                  {kind === 'return' ? 'Cantidad devuelta' : 'Cantidad'}
                </TableHead>
                {kind === 'item' && (
                  <TableHead className="w-[170px]">Descuento por unidad sin IGV</TableHead>
                )}
                {kind === 'price' && (
                  <TableHead className="w-[160px]">Precio correcto sin IGV</TableHead>
                )}
                <TableHead className="w-[120px] text-right">Total con IGV</TableHead>
              </>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map((line) => (
            <NoteLineRow
              key={line.key}
              line={line}
              sale={sale}
              code={code}
              reason={reason}
              showErrors={showErrors}
              onChange={(changes) => onChange(line.key, changes)}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
