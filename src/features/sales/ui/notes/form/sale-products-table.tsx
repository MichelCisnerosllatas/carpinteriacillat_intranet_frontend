import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import type { Sale } from '../../../data/schema'
import { formatMoney } from '../../../lib/sale-pos'

/** Productos de la venta, solo para verlos (cuando todavía no hay un motivo elegido). */
export function SaleProductsTable({ sale }: { sale: Sale }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="min-w-[200px]">Producto</TableHead>
            <TableHead className="text-right">Cantidad</TableHead>
            <TableHead className="text-right">Valor unit. sin IGV</TableHead>
            <TableHead className="text-right">Descuento</TableHead>
            <TableHead className="text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sale.details.map((detail) => (
            <TableRow key={detail.id} className="tabular-nums">
              <TableCell className="font-medium whitespace-normal">{detail.description}</TableCell>
              <TableCell className="text-right">{detail.quantity}</TableCell>
              <TableCell className="text-right">
                {formatMoney(detail.unitPrice, sale.currency)}
              </TableCell>
              <TableCell className="text-right">
                {detail.discount > 0 ? formatMoney(detail.discount, sale.currency) : '—'}
              </TableCell>
              <TableCell className="text-right font-medium">
                {formatMoney(detail.total, sale.currency)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
