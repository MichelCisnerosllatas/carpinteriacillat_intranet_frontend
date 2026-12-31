'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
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
import { getNextCode, getSeriesLetter, type SeriesBranch } from '../../lib/series-groups'
import type { SaleDocumentSeriesDto } from '../../model/saledocumentseries.dto'
import { useSaleDocumentSeriesStore } from '../../stores/useSaleDocumentSeriesStore'

export type SeriesFormTarget = {
  /** Serie que se edita. null = crear la serie propia de `branch`. */
  item: SaleDocumentSeriesDto | null
  /** Serie general del mismo comprobante. */
  general: SaleDocumentSeriesDto
  /** null = se edita la serie general. */
  branch: SeriesBranch | null
}

interface SeriesFormDialogProps {
  target: SeriesFormTarget
  onClose: () => void
}

/**
 * Crear la serie propia de una sucursal, o editar una existente (serie, último número y estado).
 * Se monta al abrir, así los campos siempre empiezan con los datos de esa serie.
 */
export function SeriesFormDialog({ target, onClose }: SeriesFormDialogProps) {
  const { item, general, branch } = target
  const { isSaving, saveError, create, update, clearSaveError } = useSaleDocumentSeriesStore()

  const initialLastNumber = item ? item.next_correlative - 1 : 0
  const [series, setSeries] = useState(item?.series ?? '')
  const [lastNumber, setLastNumber] = useState(String(initialLastNumber))
  const [status, setStatus] = useState(String(item?.status ?? 1))
  const [formError, setFormError] = useState<string | null>(null)

  const documentName = general.sale_document_type_name ?? 'comprobante'
  const letter = getSeriesLetter(general)
  const lastIssued = item?.last_issued ?? 0
  // Con comprobantes emitidos, la serie ya no se puede cambiar.
  const isSeriesLocked = lastIssued > 0

  const close = () => {
    clearSaveError()
    onClose()
  }

  /** Lo que falta o está mal, o null si se puede guardar. */
  const findError = (): string | null => {
    const isNewSeries = series !== item?.series
    if (isNewSeries && !/^[A-Z0-9]{4}$/.test(series)) {
      return 'La serie debe tener 4 letras o números.'
    }
    if (isNewSeries && letter && !series.startsWith(letter)) {
      return `Para SUNAT, esta serie debe empezar con ${letter}.`
    }
    if (!/^\d{1,8}$/.test(lastNumber) || Number(lastNumber) > 99999998) {
      return 'El último número debe ser un entero de hasta 8 cifras (0 si la serie es nueva).'
    }
    if (Number(lastNumber) < lastIssued) {
      return `Ya se emitió hasta el número ${lastIssued}: no puede ser menor.`
    }
    return null
  }

  const save = (): Promise<boolean> => {
    if (item) {
      return update(item.id, {
        ...(series !== item.series && { series }),
        ...(Number(lastNumber) !== initialLastNumber && { last_correlative: Number(lastNumber) }),
        ...(Number(status) !== item.status && { status: Number(status) }),
      })
    }
    return create({
      sale_document_type_id: general.sale_document_type_id,
      company_branch_id: branch!.id,
      series,
      last_correlative: Number(lastNumber),
    })
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const error = findError()
    setFormError(error)
    if (error || !(await save())) return

    toastSuccess('Serie guardada', series)
    close()
  }

  const error = formError ?? saveError

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && close()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{item ? `Editar serie ${item.series}` : 'Nueva serie propia'}</DialogTitle>
            <DialogDescription>
              {documentName} · {branch?.name ?? 'Serie general'}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="series-code">Serie</Label>
            <Input
              id="series-code"
              className="font-mono"
              placeholder={`Ej: ${general.series.slice(0, -1)}2`}
              maxLength={4}
              value={series}
              disabled={isSeriesLocked}
              onChange={(e) => setSeries(e.target.value.toUpperCase())}
            />
            <p className="text-muted-foreground text-xs">
              {isSeriesLocked
                ? getLockedReason(branch)
                : `4 letras o números${letter ? `, empieza con ${letter}` : ''}.`}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="series-last">Último número usado</Label>
              <InfoTooltip text="Si esta serie ya se usó en otro sistema, escribe el último número emitido y se continúa desde ahí. Si es nueva, deja 0." />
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
          {item && branch && (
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

          <NextNumberNotice
            documentName={documentName}
            nextCode={
              status === '1'
                ? `${series || '····'}-${Number(lastNumber) + 1}`
                : getNextCode(general)
            }
            skipped={status === '1' && lastIssued > 0 ? Number(lastNumber) - lastIssued : 0}
          />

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

/** Por qué no se puede cambiar la serie, y qué hacer para usar otra. */
function getLockedReason(branch: SeriesBranch | null): string {
  return branch
    ? 'Ya tiene comprobantes emitidos. Para usar otra, desactívala y crea una nueva.'
    : 'Ya tiene comprobantes emitidos. Para usar otra, crea una serie propia en la sucursal.'
}

interface NextNumberNoticeProps {
  documentName: string
  nextCode: string
  /** Números que quedarían sin usar entre el último emitido y el próximo. */
  skipped: number
}

/** Aviso de cómo saldrá el próximo comprobante con lo que está escrito en el formulario. */
function NextNumberNotice({ documentName, nextCode, skipped }: NextNumberNoticeProps) {
  return (
    <div className="bg-muted/50 rounded-md border px-3 py-2 text-sm">
      Próximo comprobante ({documentName}): <strong className="font-mono">{nextCode}</strong>
      {skipped > 0 && (
        <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
          Se saltarán {skipped} números. Después de vender ya no se puede volver atrás.
        </p>
      )}
    </div>
  )
}
