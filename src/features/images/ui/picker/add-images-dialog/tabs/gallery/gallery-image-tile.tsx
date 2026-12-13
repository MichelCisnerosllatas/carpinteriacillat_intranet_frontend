'use client'

import { Check } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { getImageUrl, getImageDisplayName } from '../../../../../lib/image-url'
import type { ImageApiItem } from '../../../../../model/imageget.dto'

interface GalleryImageTileProps {
  item: ImageApiItem
  /** Ya está en la lista de destino (no se puede volver a elegir). */
  alreadyAdded: boolean
  selected: boolean
  onToggle: () => void
}

/** Miniatura de la pestaña «Galería»: clic = marcar / desmarcar. */
export function GalleryImageTile({ item, alreadyAdded, selected, onToggle }: GalleryImageTileProps) {
  const name = getImageDisplayName(item)
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={alreadyAdded}
      title={alreadyAdded ? 'Ya está agregada' : name}
      aria-pressed={selected}
      className={cn(
        'group relative aspect-square overflow-hidden rounded-xl border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        alreadyAdded
          ? 'cursor-not-allowed border-transparent opacity-45'
          : selected
            ? 'border-primary ring-1 ring-primary/40'
            : 'border-transparent hover:border-primary/40',
      )}
    >
      <img
        src={getImageUrl(item.image_patch)}
        alt={name}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-105"
      />
      {(selected || alreadyAdded) && (
        <span className="absolute inset-0 flex items-center justify-center bg-primary/25">
          <span className="flex size-5 items-center justify-center rounded-full bg-primary shadow">
            <Check className="size-3 text-primary-foreground" />
          </span>
        </span>
      )}
      {alreadyAdded && (
        <span className="absolute inset-x-0 bottom-0 bg-black/70 py-0.5 text-center text-[9px] font-medium text-white">Ya agregada</span>
      )}
      {!alreadyAdded && (
        <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full truncate bg-black/80 px-1 py-0.5 text-[9px] text-white transition-transform duration-150 group-hover:translate-y-0">
          {name}
        </span>
      )}
    </button>
  )
}
