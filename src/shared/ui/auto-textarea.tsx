'use client'

import * as React from 'react'
import { cn } from '@/shared/lib/utils'

interface AutoTextareaProps extends Omit<React.ComponentProps<'textarea'>, 'rows'> {
  /** Líneas máximas antes de mostrar scroll. */
  maxRows?: number
}

/**
 * Textarea que crece con el contenido (ajuste por JS, funciona en todos los navegadores, no
 * depende de `field-sizing`). Arranca en 1 línea y crece hasta `maxRows`; a partir de ahí, scroll.
 */
function AutoTextarea({ className, maxRows = 4, value, ref, ...props }: AutoTextareaProps) {
  const innerRef = React.useRef<HTMLTextAreaElement | null>(null)

  const setRefs = React.useCallback(
    (node: HTMLTextAreaElement | null) => {
      innerRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )

  const resize = React.useCallback(() => {
    const el = innerRef.current
    if (!el) return
    const style = window.getComputedStyle(el)
    const lineHeight = parseFloat(style.lineHeight) || 20
    const vertical =
      parseFloat(style.paddingTop) +
      parseFloat(style.paddingBottom) +
      parseFloat(style.borderTopWidth) +
      parseFloat(style.borderBottomWidth)
    const maxHeight = lineHeight * maxRows + vertical

    el.style.height = 'auto'
    const fullHeight = el.scrollHeight + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
    el.style.height = `${Math.min(fullHeight, maxHeight)}px`
    el.style.overflowY = fullHeight > maxHeight ? 'auto' : 'hidden'
  }, [maxRows])

  // Recalcula al cambiar el valor (también cuando cambia desde fuera, p. ej. autocompletado).
  React.useLayoutEffect(() => {
    resize()
  }, [value, resize])

  // Recalcula si cambia el ancho (la columna se estrecha/ensancha y el texto re-envuelve).
  React.useEffect(() => {
    const el = innerRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    let lastWidth = el.offsetWidth
    const observer = new ResizeObserver(() => {
      if (el.offsetWidth !== lastWidth) {
        lastWidth = el.offsetWidth
        resize()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [resize])

  return (
    <textarea
      ref={setRefs}
      rows={1}
      value={value}
      data-slot="textarea"
      className={cn(
        'border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:ring-destructive/40 flex w-full resize-none rounded-md border bg-transparent px-3 py-1.5 text-base leading-5 shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        className
      )}
      {...props}
    />
  )
}

export { AutoTextarea }
