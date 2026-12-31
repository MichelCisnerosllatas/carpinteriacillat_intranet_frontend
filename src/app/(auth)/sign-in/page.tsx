import type { Metadata } from 'next'
import { AuthShell } from '@/features/auth/ui/auth-shell'
import { SignInForm } from '@/features/auth/ui/sign-in-form'

export const metadata: Metadata = { title: 'Iniciar sesión' }

export default function SignInPage() {
  return (
    <AuthShell title="Iniciar sesión">
      <SignInForm />
    </AuthShell>
  )
}
