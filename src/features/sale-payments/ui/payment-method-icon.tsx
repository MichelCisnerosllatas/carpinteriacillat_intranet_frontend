import {
  ArrowLeftRight,
  Banknote,
  CircleDollarSign,
  CreditCard,
  Smartphone,
  type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  EFECTIVO: Banknote,
  YAPE: Smartphone,
  PLIN: Smartphone,
  TRANSFERENCIA: ArrowLeftRight,
  TARJETA: CreditCard,
}

/** Icono redondo del método de pago (efectivo, Yape, tarjeta...). */
export function PaymentMethodIcon({ method }: { method: string | null }) {
  const Icon = ICONS[method ?? ''] ?? CircleDollarSign
  return (
    <span className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full">
      <Icon className="size-4" />
    </span>
  )
}
