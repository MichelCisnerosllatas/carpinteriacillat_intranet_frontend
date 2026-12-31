import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { AuthShell } from '@/features/auth/ui/auth-shell'
import { ForgotPasswordForm } from '@/features/auth/ui/forgot-password-form'

export const metadata: Metadata = { title: 'Recuperar contraseña' }

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Recuperar contraseña" description="Te enviaremos un enlace a tu correo.">
      <ForgotPasswordForm />

      <Link
        href="/sign-in"
        className="mt-6 flex items-center justify-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Volver a iniciar sesión
      </Link>
    </AuthShell>
  )
}
