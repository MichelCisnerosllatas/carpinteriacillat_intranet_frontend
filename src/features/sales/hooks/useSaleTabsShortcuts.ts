// src/features/sales/hooks/useSaleTabsShortcuts.ts
'use client'

import { useEffect, useRef } from 'react'

type Shortcuts = {
  /** Alt+N — nueva venta (pestaña). */
  onNewTab: () => void
  /** Alt+1..8 — ir a la pestaña en esa posición (0 = primera). */
  onSelectTab: (index: number) => void
  /** false mientras hay un modal abierto: los atajos no deben actuar "detrás" del modal. */
  enabled: boolean
}

/**
 * Atajos de las pestañas de "Realizar venta". Mismo patrón que `useSalePosShortcuts`.
 * Se usa `e.code` (tecla física) y no `e.key`: con Alt, algunos teclados cambian el carácter.
 */
export function useSaleTabsShortcuts(shortcuts: Shortcuts) {
  const ref = useRef(shortcuts)
  useEffect(() => {
    ref.current = shortcuts
  })

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const current = ref.current
      if (!current.enabled || !e.altKey || e.ctrlKey || e.metaKey) return

      if (e.code === 'KeyN') {
        e.preventDefault()
        current.onNewTab()
        return
      }

      // "Digit3" → posición 2
      const digit = /^Digit([1-8])$/.exec(e.code)
      if (digit) {
        e.preventDefault()
        current.onSelectTab(Number(digit[1]) - 1)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
}
