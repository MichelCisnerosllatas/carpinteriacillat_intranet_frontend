// src/features/sales/ui/pos/shortcuts-hint.tsx

import { Key } from './key'

/** Recordatorio discreto de los atajos de teclado de la pantalla. */
export function ShortcutsHint({
  showProforma,
  showTabs = false,
}: {
  showProforma: boolean
  /** Atajos de las pestañas (solo al crear ventas). */
  showTabs?: boolean
}) {
  return (
    <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      <span>
        <Key>F2</Key> producto
      </span>
      <span>
        <Key>F3</Key> cliente
      </span>
      {showProforma && (
        <span>
          <Key>F4</Key> proforma
        </span>
      )}
      <span>
        <Key>Supr</Key> quitar línea
      </span>
      <span>
        <Key>Ctrl</Key>+<Key>Enter</Key> emitir
      </span>
      {showTabs && (
        <>
          <span>
            <Key>Alt</Key>+<Key>N</Key> nueva venta
          </span>
          <span>
            <Key>Alt</Key>+<Key>1</Key>…<Key>8</Key> cambiar de venta
          </span>
        </>
      )}
    </p>
  )
}
