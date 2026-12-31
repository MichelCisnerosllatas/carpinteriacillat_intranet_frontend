import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { FormActionsBar } from '@/shared/ui/form-actions-bar'

interface FormActionsProps {
  isSubmitting: boolean
  /** Define los textos: `true` = "Guardar cambios", `false` = "Crear". */
  isEdit?: boolean
  /** Sin `onCancel` no se muestra el botón Cancelar. */
  onCancel?: () => void
  /** `false` oculta el botón de guardar (usuario sin permiso). */
  canSubmit?: boolean
  /** Condición extra para deshabilitar el botón de guardar. */
  submitDisabled?: boolean
  /** Solo si la acción no es crear ni guardar (ej: "Subir video"). */
  submitLabel?: string
  submittingLabel?: string
  /** Error al guardar (`<AlertError />`). */
  alert?: React.ReactNode
}

/** Botones Cancelar / Guardar de los formularios de crear y editar. */
export function FormActions({
  isSubmitting,
  isEdit = true,
  onCancel,
  canSubmit = true,
  submitDisabled = false,
  submitLabel = isEdit ? 'Guardar cambios' : 'Crear',
  submittingLabel = isEdit ? 'Guardando...' : 'Creando...',
  alert,
}: FormActionsProps) {
  if (!onCancel && !canSubmit) return alert ? <>{alert}</> : null

  return (
    <FormActionsBar alert={alert}>
      {onCancel && (
        <Button type="button" variant="outline" className="flex-1 sm:flex-none" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </Button>
      )}
      {canSubmit && (
        <Button type="submit" className="min-w-28 flex-1 sm:flex-none" disabled={isSubmitting || submitDisabled}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      )}
    </FormActionsBar>
  )
}
