'use client'

import { useState } from 'react'
import { ShieldCheck, Pencil, X } from 'lucide-react'

import { Button } from '@/shared/ui/button'
import type { ProfileDto } from '../../../model/profile.dto'
import { SecurityEmailSection } from './security-email-section'
import { SecurityPasswordSection } from './security-password-section'
import { SecurityDevicesSection } from './security-devices-section'

interface SecurityTabProps {
  profile: ProfileDto
}

export function SecurityTab({
  profile,
}: SecurityTabProps) {
  const [isEditing, setIsEditing] = useState(false)
  const isGoogleAccount = profile.registration_provider === 'google'
  const canChangeEmail = !isGoogleAccount
  const canChangePassword = profile.can_change_password
  const canEditSecurity = canChangeEmail || canChangePassword
  const showEditor = isEditing && canEditSecurity
  const closeEditor = () => setIsEditing(false)

  return (
    <div className="w-full min-w-0 space-y-3">

      {/* CABECERA GENERAL */}

      <header className="flex min-w-0 flex-wrap items-center justify-between gap-2">

        <div className="flex min-w-0 items-center gap-2">
          <ShieldCheck className="size-5 shrink-0 text-muted-foreground" />

          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight">
              Seguridad de la cuenta
            </h2>

            <p className="text-xs text-muted-foreground">
              Credenciales y métodos de acceso
            </p>
          </div>
        </div>

        {canEditSecurity && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(!showEditor)}
            className="ml-auto shrink-0 gap-1.5"
          >
            {showEditor ? (
              <>
                <X className="size-4" />
                Cancelar
              </>
            ) : (
              <>
                <Pencil className="size-4" />
                Editar seguridad
              </>
            )}
          </Button>
        )}

      </header>

      {/* CORREO Y CONTRASEÑA */}
      <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] items-start gap-3">

        <SecurityEmailSection
          email={profile.email}
          isGoogleAccount={isGoogleAccount}
          isEditing={showEditor}
          onCancel={closeEditor}
        />

        <SecurityPasswordSection
          canChangePassword={canChangePassword}
          isGoogleAccount={isGoogleAccount}
          isEditing={showEditor}
        />

      </div>

      {/* DISPOSITIVOS */}
      <SecurityDevicesSection />

    </div>
  )
}

// 'use client'

// import { useState } from 'react'
// import Link from 'next/link'
// import { KeyRound, LogIn, Mail, MonitorSmartphone, Pencil } from 'lucide-react'
// import { Button } from '@/shared/ui/button'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
// import { Separator } from '@/shared/ui/separator'
// import type { ProfileDto } from '../../../model/profile.dto'
// import { ChangePasswordForm } from '../../change-password-form'
// import { ChangeLoginEmailForm } from '../../change-login-email-form'
// import { Row } from '../row'

// // ─── Pestaña: Seguridad ───────────────────────────────────────────────────────

// export function SecurityTab({ profile }: { profile: ProfileDto }) {
//   // ¿Está abierto el formulario para cambiar el correo de acceso?
//   const [isChangingEmail, setIsChangingEmail] = useState(false)
//   const isGoogleAccount = profile.registration_provider === 'google'

//   return (
//     <div className="flex flex-col gap-4">
//       {/* Correo de acceso */}
//       <Card>
//         <CardHeader className="flex flex-row items-start justify-between gap-2">
//           <div className="grid gap-1.5">
//             <CardTitle className="flex items-center gap-2 text-base">
//               <LogIn className="size-4" />
//               Correo de acceso
//             </CardTitle>
//             <CardDescription>Es el correo con el que inicias sesión.</CardDescription>
//           </div>
//           {!isChangingEmail && !isGoogleAccount && (
//             <Button variant="outline" size="sm" onClick={() => setIsChangingEmail(true)}>
//               <Pencil className="size-4" />
//               Cambiar
//             </Button>
//           )}
//         </CardHeader>
//         <CardContent className="flex flex-col gap-3 text-sm">
//           <Row label="Correo actual" icon={<Mail className="size-3.5" />} value={profile.email} />
//           <Separator />
//           <Row label="Inicio de sesión" value={isGoogleAccount ? 'Google' : 'Correo y contraseña'} />

//           {isGoogleAccount && (
//             <p className="text-muted-foreground">
//               Tu cuenta inicia sesión con Google, así que su correo no se puede cambiar desde aquí.
//             </p>
//           )}

//           {isChangingEmail && (
//             <>
//               <Separator />
//               <ChangeLoginEmailForm
//                 currentEmail={profile.email}
//                 onCancel={() => setIsChangingEmail(false)}
//                 onDone={() => setIsChangingEmail(false)}
//               />
//             </>
//           )}
//         </CardContent>
//       </Card>

//       {/* Contraseña */}
//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2 text-base">
//             <KeyRound className="size-4" />
//             Cambiar contraseña
//           </CardTitle>
//         </CardHeader>
//         <CardContent>
//           {profile.can_change_password ? (
//             <ChangePasswordForm />
//           ) : (
//             <p className="text-sm text-muted-foreground">
//               Tu cuenta inicia sesión con Google, así que no tiene una contraseña propia. Si quieres crear una, usa
//               “¿Olvidaste tu contraseña?” en la pantalla de inicio de sesión.
//             </p>
//           )}
//         </CardContent>
//       </Card>

//       {/* Dispositivos */}
//       <Card>
//         <CardHeader className="flex flex-row items-center justify-between gap-2">
//           <div className="grid gap-1.5">
//             <CardTitle className="flex items-center gap-2 text-base">
//               <MonitorSmartphone className="size-4" />
//               Mis dispositivos
//             </CardTitle>
//             <CardDescription>Revisa dónde tienes la sesión abierta y ciérrala si no la reconoces.</CardDescription>
//           </div>
//           <Button asChild variant="outline" size="sm">
//             <Link href="/profile/devices">Ver</Link>
//           </Button>
//         </CardHeader>
//       </Card>
//     </div>
//   )
// }
