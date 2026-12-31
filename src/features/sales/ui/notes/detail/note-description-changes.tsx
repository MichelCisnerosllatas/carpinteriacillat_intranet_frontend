import { Info } from 'lucide-react'
import { Alert, AlertTitle } from '@/shared/ui/alert'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import type { SaleNote } from '../../../data/note'
import { formatMoney } from '../../../lib/sale-pos'

/**
 * Motivo 03: qué decía y qué debe decir cada producto. La nota va en 0, así que se muestran la
 * cantidad y los importes de la venta, que no cambian.
 */
export function NoteDescriptionChanges({ note }: { note: SaleNote }) {
  const { currency } = note.sale

  return (
    <>
      <Alert className="border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/30 dark:text-sky-200">
        <Info />
        <AlertTitle className="line-clamp-none">
          Esta nota solo corrige la descripción. Los precios y el total de la venta no cambian.
        </AlertTitle>
      </Alert>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="min-w-[160px]">Dice</TableHead>
              <TableHead className="min-w-[160px]">Debe decir</TableHead>
              <TableHead className="text-right">Cantidad vendida</TableHead>
              <TableHead className="text-right">Precio unit. sin IGV</TableHead>
              <TableHead className="text-right">Total en la venta</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {note.details.map((detail) => (
              <TableRow key={detail.id} className="tabular-nums">
                <TableCell className="text-muted-foreground whitespace-normal">
                  {detail.originalDescription}
                </TableCell>
                <TableCell className="font-medium whitespace-normal">
                  {detail.description}
                </TableCell>
                <TableCell className="text-right">{detail.originalQuantity}</TableCell>
                <TableCell className="text-right">
                  {formatMoney(detail.originalUnitPrice, currency)}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatMoney(detail.originalTotal, currency)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
