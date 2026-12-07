// src/features/sales/hooks/useHorizontalOverflow.ts
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/** Cuánto se desplaza con cada clic en las flechas ‹ › (px). */
const SCROLL_STEP = 200

/**
 * Para una fila con scroll horizontal (las pestañas): dice si hay contenido escondido a la
 * izquierda o a la derecha, y da `scrollBy` para las flechas ‹ ›.
 *
 * Uso:
 *   const { ref, canScrollLeft, canScrollRight, scrollBy } = useHorizontalOverflow<HTMLDivElement>()
 *   <div ref={ref} className="overflow-x-auto">...</div>
 *
 * `deps`: valores que cambian el contenido (ej. cantidad de pestañas) para volver a medir.
 */
export function useHorizontalOverflow<T extends HTMLElement>(deps: unknown[] = []) {
  const ref = useRef<T>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    // -1: margen para redondeos de píxeles en pantallas con zoom.
    setCanScrollLeft(el.scrollLeft > 0)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    // ResizeObserver: vuelve a medir si cambia el ancho (ventana o sidebar).
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => {
      el.removeEventListener('scroll', measure)
      observer.disconnect()
    }
  }, [measure])

  // Cambió el contenido (se abrió/cerró una pestaña): medir de nuevo.
  useEffect(measure, deps)

  const scrollBy = (direction: 'left' | 'right') => {
    ref.current?.scrollBy({
      left: direction === 'left' ? -SCROLL_STEP : SCROLL_STEP,
      behavior: 'smooth',
    })
  }

  return { ref, canScrollLeft, canScrollRight, scrollBy }
}
