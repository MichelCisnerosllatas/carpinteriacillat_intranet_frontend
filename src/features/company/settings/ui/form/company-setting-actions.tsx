// src/features/company/settings/ui/form/company-setting-actions.tsx
import type { ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { FormActionsBar } from '@/shared/ui/form-actions-bar'

interface CompanySettingActionsProps {
  isSubmitting: boolean
  /** Qué se está haciendo mientras se guarda. */
  savingStep: string | null
  /** Error al guardar (`<AlertError />`). */
  alert?: ReactNode
}

/** Barra fija de abajo: avance y botón Guardar. */

export function CompanySettingActions({ isSubmitting, savingStep, alert }: CompanySettingActionsProps) {
  return (
    <FormActionsBar alert={alert} className="flex-col items-stretch sm:flex-row sm:items-center">
      {savingStep && (
        <p role="status" className="flex items-center gap-2 text-[13px] sm:mr-auto">
          <Loader2 className="text-primary size-4 shrink-0 animate-spin" />
          <span>
            {savingStep} <span className="text-muted-foreground">Puede tardar unos segundos.</span>
          </span>
        </p>
      )}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="
          w-full min-w-40
          transition-transform duration-200
          active:scale-[0.98]
          sm:w-auto
        "
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" />
            Guardando...
          </>
        ) : (
          'Guardar cambios'
        )}
      </Button>
    </FormActionsBar>
  )
}