import type { ReactNode } from 'react'
import Image from 'next/image'
import { AuthShowcase } from './auth-showcase'
import { AuthWoodBackdrop } from './auth-wood-backdrop'

interface AuthShellProps {
  title: string
  /** Una frase corta bajo el título (opcional). */
  description?: string
  children: ReactNode
}

/**
 * Marco de las pantallas públicas (iniciar sesión, recuperar contraseña): panel de madera con una
 * muestra del sistema a la izquierda (en celular, solo una franja con el logo) y el formulario.
 */
export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <main className="flex min-h-svh flex-col bg-background lg:grid lg:grid-cols-[1.15fr_1fr]">
      <AuthShowcase />

      <div className="relative flex h-36 shrink-0 items-center justify-center overflow-hidden bg-neutral-950 lg:hidden">
        <AuthWoodBackdrop />
        <Image
          src="/cillat/logo1.png"
          alt="Carpintería Cillat"
          width={440}
          height={440}
          priority
          className="relative aspect-[5/2] w-52 object-cover"
        />
      </div>

      <section className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-10 sm:px-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,oklch(0.828_0.189_84.429_/_0.12),transparent_45%)]"
        />
        <div className="relative w-full max-w-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-500">
          <div className="mb-6 space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            {description && <p className="text-[13px] text-muted-foreground">{description}</p>}
          </div>

          {children}

          <p className="mt-8 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} Carpintería Cillat
          </p>
        </div>
      </section>
    </main>
  )
}
