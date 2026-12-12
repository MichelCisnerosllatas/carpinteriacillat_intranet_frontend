'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import NProgress from 'nprogress'
import { ArrowUpRight, Maximize2, LayoutGrid, CalendarDays, Layers, Trees, Palette, Ruler, PaintRoller, Clock, MapPin, ListOrdered, Clapperboard, ClipboardList, EyeOff, ImageOff, Images, Pencil, Sofa, SplitSquareHorizontal, Star, TriangleAlert } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { ImageLightbox, type LightboxImage } from '@/shared/ui/image-lightbox'
import { cn } from '@/shared/lib/utils'
import { webWorksService } from '../../services/web-works.service'
import { mapWebWorkFromApi } from '../../stores/useWebWorkListStore'
import { getTypeWorkBadge, getWebWorkStateOption, RESTORATION_KEY } from '../../data/data'
import type { WebWork } from '../../data/schema'
import { WebWorksError } from '../web-works-error'
import { useCan } from '@/features/auth/hooks/usePermission'
import { VideoPlayer } from '@/features/videos/ui/player/video-player'
import { VideoSourceBadge } from '@/features/videos/ui/player/video-source-badge'
import { DateTimeUI2, formatDate } from '@/shared/ui/datetime_ui2'
const priceFormatter = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

// Dos columnas como máximo, según el ancho real de la ficha.
const detailGrid = 'grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(140px,calc(50%_-_8px))),1fr))] gap-x-4 gap-y-2.5'


export function WebWorkDetail({ id }: { id: string }) {
  const router = useRouter()
  // Botones según permisos (ver ROLES_Y_PERMISOS.md)
  const canEdit = useCan('web_works.update')
  const [item, setItem]           = useState<WebWork | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError]         = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [lightbox, setLightbox]   = useState<{ images: LightboxImage[]; index: number } | null>(null)

  const [tab, setTab] = useState<'overview' | 'photos' | 'pairs' | 'videos'>('overview')
  const [selected, setSelected] = useState<string | null>(null)

  // Se pide siempre por id: el listado no trae fotos ni pares completos
  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)
    setSelected(null)
    setTab('overview')
    webWorksService.getById(Number(id))
      .then((res) => {
        if (cancelled) return
        if (res.success && res.data) setItem(mapWebWorkFromApi(res.data))
        else setError(res.message || 'No se encontró el trabajo.')
      })
      .catch((e: any) => { if (!cancelled) setError(e?.response?.data?.message ?? 'No se pudo cargar el trabajo.') })
      .finally(() => { if (!cancelled) setIsLoading(false) })
    return () => { cancelled = true }
  }, [id, reloadKey])

  if (isLoading) return <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Cargando...</div>
  if (error || !item) return <WebWorksError title="Error al cargar el trabajo" message={error ?? undefined} onRetry={() => { setIsLoading(true); setError(null); setReloadKey((k) => k + 1) }} />

  const stateOpt = getWebWorkStateOption(item.stateValue)
  const isRestoration = item.typeworkKey === RESTORATION_KEY
  const galleryImages: LightboxImage[] = item.images.filter((i) => i.url).map((i) => ({ src: i.url as string, alt: i.caption ?? i.name }))

  const facts: Array<{ label: string; value: ReactNode; icon: typeof Layers }> = [
    { label: 'Categoría', value: item.categoryName, icon: Layers },
    { label: 'Madera', value: item.woodName, icon: Trees },
    { label: 'Estilo', value: item.style, icon: Palette },
    { label: 'Medidas', value: item.measures, icon: Ruler },
    { label: 'Acabado', value: item.finish, icon: PaintRoller },
    { label: 'Tiempo de fabricación', value: item.buildTime, icon: Clock },
    { label: 'Ubicación', value: item.location, icon: MapPin },
    { label: 'Fecha de entrega', value: formatDate(item.deliveredAt), icon: CalendarDays },
    { label: 'Orden en la galería', value: item.order != null ? String(item.order) : null, icon: ListOrdered },
  ]

  const hasValue = (value: ReactNode) => value != null && (typeof value !== 'string' || value.trim() !== '')
  const availableFacts = facts.filter(({ value }) => hasValue(value))
  const missingFacts = facts.filter(({ value }) => !hasValue(value)).map(({ label }) => label)
  if (item.priceApprox == null) missingFacts.push('Precio aproximado')
  const media: LightboxImage[] = [
    ...(item.coverUrl ? [{ src: item.coverUrl, alt: item.title }] : []),
    ...item.images.filter((image) => image.visible && image.url && image.url !== item.coverUrl).map((image) => ({ src: image.url as string, alt: image.caption ?? image.name })),
  ]
  const activeImage = media.find((image) => image.src === selected) ?? media[0]
  const tabs = [
    { id: 'overview', label: 'Resumen', icon: LayoutGrid, count: null },
    { id: 'photos', label: 'Fotografías', icon: Images, count: item.images.length },
    ...((isRestoration || item.pairs.length > 0) ? [{ id: 'pairs' as const, label: 'Antes y después', icon: SplitSquareHorizontal, count: item.pairs.length }] : []),
    { id: 'videos', label: 'Videos', icon: Clapperboard, count: item.videos.length },
  ] as const

  return (
    <div className="w-full min-w-0 space-y-3">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Trabajo #{item.id}</span>
            <span>·</span>
            <Badge variant="outline" className={cn('text-xs', getTypeWorkBadge(item.typeworkKey))}>{item.typeworkName}</Badge>
            <Badge variant="outline" className={cn('text-xs', stateOpt.badge)}>{stateOpt.label}</Badge>
          </div>
          <h1 className="break-words text-xl font-semibold tracking-tight sm:text-2xl">{item.title}</h1>
        </div>
        {canEdit && <Button size="sm" onClick={() => { NProgress.start(); router.push(`/web-works/edit/${item.id}`) }}><Pencil className="mr-1.5 size-4" />Editar trabajo</Button>}
      </header>
      <nav aria-label="Secciones del trabajo" className="flex gap-1 overflow-x-auto border-b">
        {tabs.map(({ id: key, label, icon: Icon, count }) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={cn('flex flex-wrap items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors', tab === key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground')}>
            <Icon className="size-4" />{label}{count !== null && <span className="rounded bg-muted px-1.5 text-xs tabular-nums">{count}</span>}
          </button>
        ))}
      </nav>
      {tab === 'overview' && (
        <section className="grid min-w-0 items-start gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))]">
          <div className="min-w-0 space-y-2">
            {activeImage ? (
              <div className="overflow-hidden rounded-lg border bg-card">
                <button type="button" onClick={() => setLightbox({ images: media, index: media.indexOf(activeImage) })} className="group relative block w-full overflow-hidden bg-muted" aria-label="Ampliar fotografía">
                  <img src={activeImage.src} alt={activeImage.alt} className="block h-auto max-h-[340px] w-full object-contain" />
                  <span className="absolute right-2 top-2 rounded-md bg-black/60 p-2 text-white"><Maximize2 className="size-4" /></span>
                  {activeImage.src === item.coverUrl && <span className="absolute bottom-2 left-2 rounded bg-black/65 px-2 py-1 text-xs text-white">Portada</span>}
                </button>
                {media.length > 1 && <div className="flex items-center gap-2 overflow-x-auto border-t p-2">
                  {media.map((image, index) => <button key={`${image.src}-${index}`} type="button" aria-label={`Ver fotografía ${index + 1}`} aria-pressed={activeImage.src === image.src} onClick={() => setSelected(image.src)} className={cn('h-14 w-20 shrink-0 overflow-hidden rounded-md border-2', activeImage.src === image.src ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100')}><img src={image.src} alt={image.alt} className="h-full w-full object-cover" /></button>)}
                </div>}
              </div>
            ) : <div className="flex items-center gap-2 rounded-lg border border-dashed p-3 text-sm text-muted-foreground"><ImageOff className="size-4" />Sin fotografías disponibles</div>}
            {!item.coverUrl && media.length > 0 && <p className="text-xs text-muted-foreground">Sin portada asignada. Se muestra la primera fotografía disponible.</p>}
            {item.description?.trim() && <div className="rounded-lg border bg-card px-3 py-2"><h2 className="mb-1 text-sm font-semibold">Descripción</h2><p className="whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">{item.description}</p></div>}
          </div>
          <div className="min-w-0 divide-y overflow-hidden rounded-lg border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-3 py-2.5">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <ClipboardList className="size-4 shrink-0 text-muted-foreground" />Ficha técnica
              </h2>
              {item.priceApprox != null && (
                <div className="min-w-0 text-left">
                  <p className="text-xs text-muted-foreground">Precio aproximado</p>
                  <p className="break-words text-xl font-semibold tracking-tight tabular-nums">{priceFormatter.format(item.priceApprox)}</p>
                </div>
              )}
            </div>
            <div className="px-3 py-2.5">
              {availableFacts.length > 0 ? (
                <dl className={detailGrid}>
                  {availableFacts.map(({ label, value, icon: Icon }) => (
                    <div key={label} className="flex min-w-0 items-start gap-2 text-left">
                      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <dt className="break-words text-xs text-muted-foreground">{label}</dt>
                        <dd className="mt-0.5 break-words text-sm font-medium leading-snug">{value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              ) : <p className="text-xs text-muted-foreground">Sin especificaciones registradas.</p>}
              {missingFacts.length > 0 && (
                <details className="mt-2 text-xs text-muted-foreground">
                  <summary className="cursor-pointer py-1">{missingFacts.length} campos sin completar</summary>
                  <dl className={cn(detailGrid, 'py-2')}>
                    {missingFacts.map((label) => <div key={label} className="min-w-0"><dt className="break-words">{label}</dt><dd>—</dd></div>)}
                  </dl>
                </details>
              )}
            </div>
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-3 py-2.5">
              <div className="min-w-0 flex-1 basis-[140px]">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Sofa className="size-3.5 shrink-0" />Mueble relacionado</p>
                {item.furnitureId ? (
                  <Link href={`/furnitures/edit/${item.furnitureId}`} className="mt-0.5 inline-flex max-w-full items-start gap-1 text-sm font-medium text-primary hover:underline">
                    <span className="min-w-0 break-words">{item.furnitureName ?? `#${item.furnitureId}`}</span><ArrowUpRight className="mt-0.5 size-3.5 shrink-0" />
                  </Link>
                ) : <p className="mt-0.5 break-words text-sm">Sin mueble asociado</p>}
              </div>
              <div className="min-w-0 text-left">
                <p className="text-xs text-muted-foreground">{item.testimoniesCount} {item.testimoniesCount === 1 ? 'reseña' : 'reseñas'}</p>
                {item.ratingAvg != null && <p className="mt-0.5 flex items-center gap-1 text-sm font-medium text-amber-600 dark:text-amber-400"><Star className="size-3.5 fill-current" />{item.ratingAvg.toFixed(1)}</p>}
              </div>
            </div>
            <div className="px-3 py-2.5">
              <h2 className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><CalendarDays className="size-3.5 shrink-0" />Información del registro</h2>
              <dl className={detailGrid}>
                <DateTimeUI2
                  label="Creado el"
                  value={item.createdAt}
                />
    
                <DateTimeUI2
                  label="Última actualización"
                  value={item.updatedAt}
                />
                {/* <RecordDate label="Creado el" value={item.createdAt} />
                <RecordDate label="Última actualización" value={item.updatedAt} /> */}
              </dl>
            </div>
          </div>
        </section>
      )}
      {/* Galería */}
      {tab === 'photos' && <section className="space-y-2">
        <h2 className="text-sm font-semibold">Fotos de galería ({item.images.length})</h2>
        <div>
          {item.images.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin fotos de galería.</p>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,200px),1fr))] gap-3">
              {item.images.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => img.url && setLightbox({ images: galleryImages, index: Math.max(galleryImages.findIndex((g) => g.src === img.url), 0) })}
                  className={cn('flex flex-col gap-1 text-left', !img.visible && 'opacity-75')}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border bg-muted">
                    {img.url ? <img src={img.url} alt={img.caption ?? img.name} className="h-full w-full object-cover" /> : <ImageOff className="m-auto size-5 text-muted-foreground" />}
                    {!img.visible && <span className="absolute right-1 top-1 flex items-center gap-0.5 rounded bg-black/70 px-1.5 text-[10px] text-white"><EyeOff className="size-3" />Oculta</span>}
                    {item.coverId === img.idImage && <span className="absolute bottom-1 right-1 flex items-center gap-0.5 rounded bg-amber-500 px-1.5 text-[10px] text-white"><Star className="size-3" />Portada</span>}
                  </div>
                  {img.caption && <span className="line-clamp-1 text-xs text-muted-foreground">{img.caption}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>}

      {/* Pares Antes / Después */}
      {tab === 'pairs' && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Antes y después ({item.pairs.length})</h2>
          <div>
            {item.pairs.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin pares: este trabajo no aparece en el comparador «Restauración».</p>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-3">
                {item.pairs.map((pair, idx) => {
                  const pairImages: LightboxImage[] = [pair.before, pair.after]
                    .filter((p): p is NonNullable<typeof p> => !!p?.url)
                    .map((p) => ({ src: p.url as string, alt: p.name }))
                  return (
                    <div key={pair.id} className={cn('flex flex-col gap-2 rounded-lg border p-2', !pair.visible && 'opacity-75')}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">Par {idx + 1}</span>
                        {!pair.visible && <span className="flex items-center gap-0.5 text-muted-foreground"><EyeOff className="size-3" />Oculto</span>}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {(['before', 'after'] as const).map((side, sIdx) => {
                          const ref = pair[side]
                          return (
                            <button
                              key={side}
                              type="button"
                              onClick={() => ref?.url && setLightbox({ images: pairImages, index: Math.max(pairImages.findIndex((p) => p.src === ref.url), 0) })}
                              className="relative aspect-[4/3] overflow-hidden rounded border bg-muted"
                            >
                              {ref?.url ? <img src={ref.url} alt={ref.name} className="h-full w-full object-cover" /> : <ImageOff className="m-auto size-5 text-muted-foreground" />}
                              <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 text-[10px] text-white">{sIdx === 0 ? 'Antes' : 'Después'}</span>
                            </button>
                          )
                        })}
                      </div>
                      {pair.caption && <span className="text-xs text-muted-foreground">{pair.caption}</span>}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Videos (en la web van entre «Antes y después» y «Comentarios») */}
      {tab === 'videos' && <section className="space-y-2">
        <h2 className="text-sm font-semibold">Videos ({item.videos.length})</h2>
        <div>
          {item.videos.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin videos.</p>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-3">
              {item.videos.map((v, idx) => (
                <div key={v.id} className={cn('flex flex-col gap-2 rounded-lg border p-2', !v.visible && 'opacity-75')}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="line-clamp-1 font-semibold">{idx + 1}. {v.name}</span>
                    <span className="flex flex-wrap items-center gap-1.5">
                      {v.video && <VideoSourceBadge source={v.video.source} />}
                      {!v.visible && <span className="flex items-center gap-0.5 text-muted-foreground"><EyeOff className="size-3" />Oculto</span>}
                    </span>
                  </div>
                  {v.video
                    ? <VideoPlayer video={v.video} title={v.caption ?? v.name} />
                    : <div className="flex aspect-video items-center justify-center rounded-md border bg-muted text-xs text-muted-foreground">El video ya no existe en el banco.</div>}
                  {!v.videoActive && v.video && (
                    <span className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-300"><TriangleAlert className="size-3" />Inactivo en el banco: no se ve en la web.</span>
                  )}
                  {v.caption && <span className="text-xs text-muted-foreground">{v.caption}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>}

      <ImageLightbox
        images={lightbox?.images ?? []}
        open={lightbox != null}
        onOpenChange={(open) => { if (!open) setLightbox(null) }}
        initialIndex={lightbox?.index ?? 0}
        title={item.title}
      />
    </div>
  )
}