import { Mail, LogIn, Info } from 'lucide-react'

import type { ProfileDto } from '../../../model/profile.dto'
import { ChangeLoginEmailForm } from '../../change-login-email-form'

import { SecuritySection } from './security-section'
import { SecurityInfoRow } from './security-info-row'

interface SecurityEmailSectionProps {
  email: ProfileDto['email']
  isGoogleAccount: boolean
  isEditing: boolean
  onCancel: () => void
}

export function SecurityEmailSection({
  email,
  isGoogleAccount,
  isEditing,
  onCancel,
}: SecurityEmailSectionProps) {
  const showEditor = isEditing && !isGoogleAccount

  return (
    <SecuritySection
      title={
        showEditor
          ? 'Cambiar correo de acceso'
          : 'Correo de acceso'
      }
      icon={Mail}
      isEditing={showEditor}
    >

      {showEditor ? (

        /* MODO EDICIÓN */

        <div className="min-w-0 space-y-2">

          <div className="rounded-md bg-muted/40 px-2 py-1.5">

            <SecurityInfoRow
              label="Correo actual"
              value={
                <span className="break-all">
                  {email}
                </span>
              }
            />

          </div>

          <ChangeLoginEmailForm
            currentEmail={email}
            onCancel={onCancel}
            onDone={onCancel}
          />

        </div>

      ) : (

        /* MODO INFORMATIVO */

        <div className="min-w-0 divide-y">

          <SecurityInfoRow
            label="Correo actual"
            icon={Mail}
            value={
              <span className="break-all">
                {email}
              </span>
            }
          />

          <SecurityInfoRow
            label="Inicio de sesión"
            icon={LogIn}
            value={
              isGoogleAccount ? (
                <span className="inline-flex items-center gap-1.5">
                  <GoogleIcon />
                  Google
                </span>
              ) : (
                'Correo y contraseña'
              )
            }
          />

          {isGoogleAccount && (
            <div className="flex items-start gap-1.5 py-2">

              <Info className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />

              <p className="text-xs leading-relaxed text-muted-foreground">
                El correo de acceso es administrado por
                Google y no se puede cambiar desde aquí.
              </p>

            </div>
          )}

        </div>

      )}

    </SecuritySection>
  )
}

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="size-4 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.43h11a9.4 9.4 0 0 1-4.08 6.17v5.13h6.61c3.87-3.57 6.08-8.83 6.08-14.81z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.51 0 10.13-1.83 13.51-4.73l-6.61-5.13c-1.83 1.23-4.17 1.96-6.9 1.96-5.32 0-9.83-3.59-11.44-8.42H5.74v5.29A20 20 0 0 0 24 44z"
      />
      <path
        fill="#FBBC05"
        d="M12.56 27.68a12.02 12.02 0 0 1 0-7.36v-5.29H5.74a20 20 0 0 0 0 17.94l6.82-5.29z"
      />
      <path
        fill="#EA4335"
        d="M24 11.9c3 0 5.69 1.03 7.82 3.06l5.87-5.87C34.17 5.76 29.5 4 24 4A20 20 0 0 0 5.74 15.03l6.82 5.29C14.17 15.49 18.68 11.9 24 11.9z"
      />
    </svg>
  )
}
