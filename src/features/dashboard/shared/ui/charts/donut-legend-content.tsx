type Props = {
  label: string
  /** Texto ya formateado (ej. "10 · 20 %"). */
  detail: string
  /** Color CSS del segmento. */
  color: string
}

// Contenido de una fila de la leyenda de la dona: cuadrito de color, nombre y detalle.
export function DonutLegendContent({ label, detail, color }: Props) {
  return (
    <>
      <span
        className='h-2.5 w-2.5 shrink-0 rounded-[2px] bg-(--segment-color)'
        style={{ ['--segment-color' as string]: color }}
      />
      <span className='min-w-0 flex-1 truncate'>{label}</span>
      <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>{detail}</span>
    </>
  )
}
