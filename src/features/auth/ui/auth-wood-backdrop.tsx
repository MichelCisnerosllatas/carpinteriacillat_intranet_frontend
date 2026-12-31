import Image from 'next/image'

/** Fondo de madera oscura con luz amarilla. El contenedor debe ser `relative overflow-hidden`. */
export function AuthWoodBackdrop() {
  return (
    <div aria-hidden className="absolute inset-0">
      <Image src="/cillat/fondo-madera.jpg" alt="" fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
      <div className="absolute inset-0 bg-linear-to-b from-black/50 via-black/20 to-black/70" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_40%,oklch(0.828_0.189_84.429_/_0.22),transparent_55%)]" />
    </div>
  )
}
