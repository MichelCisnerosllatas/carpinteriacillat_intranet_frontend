import { Info } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { CREDIT_NOTE, REASON_HELP, type NoteCode, type NoteReason } from '../../../data/note'

/** Qué hay que llenar, según el motivo. */
const getSteps = (code: NoteCode, reason: NoteReason): string => {
  switch (reason.kind) {
    case 'full':
      return 'Solo revisa los productos y envía: la nota es por el total de la venta.'
    case 'description':
      return 'Marca el producto mal escrito y escribe cómo debe decir. No cambia el importe.'
    case 'discount':
      return 'Escribe el descuento sobre toda la venta, en porcentaje o en monto.'
    case 'item':
      return 'Marca los productos y escribe cuánto se descuenta por unidad.'
    case 'return':
      return 'Marca los productos y escribe cuántas unidades devolvió. El precio es el de la venta.'
    case 'price':
      return code === CREDIT_NOTE
        ? 'Marca los productos y escribe el precio que correspondía: la nota devuelve la diferencia.'
        : 'Marca los productos y escribe el precio que correspondía: la nota cobra la diferencia.'
    case 'amount':
      return 'Escribe el concepto y su monto.'
    case 'installments':
      return 'Escribe las cuotas como deben quedar. La nota no cambia el total de la factura.'
    case 'unavailable':
      return 'Este motivo no se puede usar en este sistema.'
  }
}

/** Aviso del motivo elegido: cuándo se usa y qué hay que llenar. */
export function NoteReasonAlert({ code, reason }: { code: NoteCode; reason: NoteReason }) {
  return (
    <Alert className="border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/30 dark:text-sky-200">
      <Info />
      <AlertTitle className="line-clamp-none">
        {REASON_HELP[code][reason.code] ?? reason.label}
      </AlertTitle>
      <AlertDescription className="text-current">{getSteps(code, reason)}</AlertDescription>
    </Alert>
  )
}
