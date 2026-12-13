
import {
  KeyRound,
  ShieldCheck,
  Info,
} from 'lucide-react'

import { ChangePasswordForm } from '../../change-password-form'

import { SecuritySection } from './security-section'
import { SecurityInfoRow } from './security-info-row'

interface SecurityPasswordSectionProps {
  canChangePassword: boolean
  isGoogleAccount: boolean
  isEditing: boolean
}

export function SecurityPasswordSection({
  canChangePassword,
  isGoogleAccount,
  isEditing,
}: SecurityPasswordSectionProps) {
  const showEditor =
    isEditing && canChangePassword

  return (
    <SecuritySection
      title={
        showEditor
          ? 'Cambiar contraseña'
          : 'Contraseña'
      }
      icon={KeyRound}
      isEditing={showEditor}
    >

      {showEditor ? (

        /* MODO EDICIÓN */

        <div className="min-w-0 space-y-2">

          <div className="flex items-start gap-1.5 rounded-md bg-muted/40 px-2 py-1.5">

            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />

            <p className="text-xs leading-relaxed text-muted-foreground">
              Utiliza una contraseña segura y exclusiva
              para tu cuenta.
            </p>

          </div>

          <ChangePasswordForm />

        </div>

      ) : canChangePassword ? (

        /* MODO INFORMATIVO */

        <div className="min-w-0 divide-y">

          <SecurityInfoRow
            label="Contraseña"
            icon={KeyRound}
            value={
              <span
                className="tracking-[0.18em]"
                aria-label="Contraseña protegida"
              >
                ••••••••
              </span>
            }
          />

          <SecurityInfoRow
            label="Tipo de credencial"
            icon={ShieldCheck}
            value="Personal"
          />

        </div>

      ) : (

        /* CAMBIO NO DISPONIBLE */

        <div className="flex items-start gap-2 py-1">

          <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

          <div className="min-w-0 space-y-1">

            <p className="text-sm font-medium">
              {isGoogleAccount
                ? 'Acceso mediante Google'
                : 'Cambio de contraseña no disponible'}
            </p>

            <p className="text-xs leading-relaxed text-muted-foreground">
              {isGoogleAccount
                ? 'Tu cuenta no tiene una contraseña propia. Si deseas crear una, utiliza “¿Olvidaste tu contraseña?” en la pantalla de inicio de sesión.'
                : 'Actualmente no puedes cambiar la contraseña desde esta sección.'}
            </p>

          </div>

        </div>

      )}

    </SecuritySection>
  )
}
