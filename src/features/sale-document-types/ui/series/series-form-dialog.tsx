'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useVisibleBranches } from '@/features/company/branches'
import { toastSuccess } from '@/shared/lib/toast'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { AlertError } from '@/widgets/alerts_components'
import type { SaleDocumentSeriesDto } from '../../model/saledocumentseries.dto'
import { useSaleDocumentSeriesStore } from '../../stores/useSaleDocumentSeriesStore'

interface SeriesFormDialogProps {
  /** Serie que se edita. null = crear una serie de sucursal. */
  item: SaleDocumentSeriesDto | null
  onClose: () => void
}

/**
 * Crear la serie propia de una sucursal, o cambiar el último número y el estado de una existente.
 * Se monta al abrir, así los campos siempre empiezan con los datos de esa serie.
 */
export function SeriesFormDialog({ item, onClose }: SeriesFormDialogProps) {
  const { items, isSaving, saveError, create, update, clearSaveError } =
    useSaleDocumentSeriesStore()
  const branches = useVisibleBranches()
  const [typeId, setTypeId] = useState('')
  const [branchId, setBranchId] = useState('')
  const [series, setSeries] = useState('')
  const [lastNumber, setLastNumber] = useState(String(item?.last_correlative ?? 0))
  const [status, setStatus] = useState(String(item?.status ?? 1))
  const [formError, setFormError] = useState<string | null>(null)

  // Cada tipo de comprobante tiene una sola serie general: de ahí salen las opciones.
  const documentTypes = items.filter((s) => s.is_general)

  const close = () => {
    clearSaveError()
    onClose()
  }

  /** Lo que falta o está mal, o null si se puede guardar. */
  const findError = (): string | null => {
    if (!item && !typeId) return 'Elige el tipo de comprobante.'
    if (!item && !branchId) return 'Elige la sucursal.'
    if (!item && !/^[A-Z0-9]{4}$/.test(series)) {
      return 'La serie debe tener 4 letras o números. Ej: F002.'
    }
    if (!/^\d{1,8}$/.test(lastNumber)) return 'El último número debe ser un entero (0 si es nueva).'
    return null
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const error = findError()
    setFormError(error)
    if (error) return

    const saved = item
      ? await update(item.id, { last_correlative: Number(lastNumber), status: Number(status) })
      : await create({
          sale_document_type_id: Number(typeId),
          company_branch_id: Number(branchId),
          series,
          last_correlative: Number(lastNumber),
        })
    if (!saved) return

    toastSuccess('Serie guardada', item?.series ?? series)
    close()
  }

  const error = formError ?? saveError

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && close()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{item ? `Serie ${item.series}` : 'Nueva serie de sucursal'}</DialogTitle>
            <DialogDescription>
              {item
                ? `${item.sale_document_type_name ?? ''} · ${item.branch_name ?? 'Toda la empresa'}`
                : 'Las ventas de esa sucursal usarán esta serie en vez de la general.'}
            </DialogDescription>
          </DialogHeader>

          {!item && (
            <>
              <div className="flex flex-col gap-2">
                <Label htmlFor="series-type">Tipo de comprobante</Label>
                <Select value={typeId} onValueChange={setTypeId}>
                  <SelectTrigger id="series-type" className="w-full">
                    <SelectValue placeholder="Elegir..." />
                  </SelectTrigger>
                  <SelectContent>
                    {documentTypes.map((s) => (
                      <SelectItem key={s.id} value={String(s.sale_document_type_id)}>
                        {s.sale_document_type_name} ({s.series})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="series-branch">Sucursal</Label>
                <Select value={branchId} onValueChange={setBranchId}>
                  <SelectTrigger id="series-branch" className="w-full">
                    <SelectValue placeholder="Elegir..." />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={String(b.id)}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="series-code">Serie</Label>
                  <InfoTooltip text="4 caracteres. Para SUNAT, la de factura empieza con F (F002) y la de boleta con B (B002)." />
                </div>
                <Input
                  id="series-code"
                  placeholder="F002"
                  maxLength={4}
                  value={series}
                  onChange={(e) => setSeries(e.target.value.toUpperCase())}
                />
              </div>
            </>
          )}

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="series-last">Último número usado</Label>
              <InfoTooltip text="Solo si esta serie ya se usó en otro sistema: escribe el último número emitido y la siguiente venta continuará desde ahí. Si es nueva, deja 0." />
            </div>
            <Input
              id="series-last"
              inputMode="numeric"
              maxLength={8}
              value={lastNumber}
              onChange={(e) => setLastNumber(e.target.value.replace(/\D/g, ''))}
            />
          </div>

          {/* La serie general siempre está activa. */}
          {item?.company_branch_id && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="series-status">Estado</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id="series-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Activa</SelectItem>
                  <SelectItem value="0">Inactiva (se usa la serie general)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {error && <AlertError title="No se pudo guardar" message={error} />}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={close} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="size-4 animate-spin" />}
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
