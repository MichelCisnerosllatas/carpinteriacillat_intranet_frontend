'use client'

import { useEffect, useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { IconButton } from '@/shared/ui/icon-button'
import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { AlertError } from '@/widgets/alerts_components'
import type { SaleDocumentSeriesDto } from '../../model/saledocumentseries.dto'
import { useSaleDocumentSeriesStore } from '../../stores/useSaleDocumentSeriesStore'
import { SeriesFormDialog } from './series-form-dialog'

/** Series y numeración, debajo de la lista de Tipos de Comprobante. */
export function SeriesSection() {
  const { items, isLoading, loadError, load } = useSaleDocumentSeriesStore()
  const canCreate = useCan('sale_document_types.create')
  const canUpdate = useCan('sale_document_types.update')
  // undefined = cerrado, null = crear, una serie = editarla.
  const [editing, setEditing] = useState<SaleDocumentSeriesDto | null | undefined>(undefined)

  useEffect(() => {
    void load()
  }, [load])

  return (
    <Card className="gap-4">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <CardTitle className="text-base">Series y numeración</CardTitle>
          <InfoTooltip text="Cada venta usa la serie de su sucursal. Si la sucursal no tiene una propia, usa la general del tipo de comprobante." />
        </div>
        {canCreate && (
          <Button size="sm" variant="outline" onClick={() => setEditing(null)}>
            <Plus className="size-4" />
            Serie de sucursal
          </Button>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {loadError && <AlertError title="No se pudieron cargar las series" message={loadError} />}
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-xs">Serie</TableHead>
                <TableHead className="text-xs">Comprobante</TableHead>
                <TableHead className="text-xs">Se usa en</TableHead>
                <TableHead className="text-xs">Último número anterior</TableHead>
                <TableHead className="text-xs">Estado</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono text-sm font-medium">{item.series}</TableCell>
                  <TableCell className="text-sm">{item.sale_document_type_name ?? '—'}</TableCell>
                  <TableCell className="text-sm">
                    {item.is_general ? 'Toda la empresa' : (item.branch_name ?? 'Ya no se usa')}
                  </TableCell>
                  <TableCell className="text-sm tabular-nums">{item.last_correlative}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {item.status === 1 ? 'Activa' : 'Inactiva'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {canUpdate && (
                      <IconButton
                        label={`Editar serie ${item.series}`}
                        icon={<Pencil />}
                        variant="ghost"
                        className="size-8"
                        onClick={() => setEditing(item)}
                      />
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground h-16 text-center text-sm">
                    {isLoading ? 'Cargando...' : 'No hay series para mostrar.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {editing !== undefined && (
        <SeriesFormDialog item={editing} onClose={() => setEditing(undefined)} />
      )}
    </Card>
  )
}
