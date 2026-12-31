import Image from 'next/image'
import { CircleCheck, Hammer } from 'lucide-react'
import { AuthAppPreview } from './auth-app-preview'
import { AuthFloatingCard } from './auth-floating-card'
import { AuthWoodBackdrop } from './auth-wood-backdrop'

/** Panel izquierdo de las pantallas públicas (solo en pantallas grandes). Siempre oscuro. */
export function AuthShowcase() {
  return (
    <aside className="sticky top-0 hidden h-svh flex-col justify-between gap-6 overflow-hidden bg-neutral-950 p-10 lg:flex xl:p-12 [@media(max-height:740px)]:p-8">
      <AuthWoodBackdrop />

      {/* El archivo es cuadrado y tiene mucho margen: object-cover lo recorta al logo */}
      <Image
        src="/cillat/logo1.png"
        alt="Carpintería Cillat"
        width={440}
        height={440}
        priority
        className="relative aspect-[5/2] w-44 object-cover"
      />

      {/* Muestra decorativa del sistema: sin montos ni nombres, no son datos reales */}
      <div
        aria-hidden
        className="relative mx-auto flex min-h-0 w-full max-w-xl flex-1 items-center px-6 perspective-[1600px] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-8 motion-safe:duration-700"
      >
        <div className="relative w-full rotate-x-[4deg] -rotate-y-[10deg] transform-3d [@media(max-height:740px)]:scale-80">
          <AuthAppPreview />
          <AuthFloatingCard
            icon={CircleCheck}
            title="Proforma aprobada"
            subtitle="Lista para producir"
            className="-left-6 bottom-10"
          />
          <AuthFloatingCard
            icon={Hammer}
            title="Pedido en producción"
            subtitle="En el taller"
            className="-right-4 -top-6 motion-safe:[animation-delay:-3s]"
          />
        </div>
      </div>

      <p className="relative max-w-sm text-2xl font-semibold leading-snug tracking-tight text-balance text-white xl:text-3xl">
        Gestiona tu taller <span className="text-primary">desde un solo lugar.</span>
      </p>
    </aside>
  )
}
