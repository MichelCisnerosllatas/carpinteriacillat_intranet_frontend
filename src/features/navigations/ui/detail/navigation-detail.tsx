'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Pencil,
  Navigation2,
  CalendarDays,
  ListOrdered,
  Link2,
  Globe,
  GlobeLock,
  Loader2,
} from 'lucide-react'
import NProgress from 'nprogress'

import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/lib/utils'
import { getVisibilityStateOption } from '@/shared/config/entity-states'
import { usePreviewOnView } from '@/shared/hooks/use-preview-on-view'
import type { PreviewPayload } from '@/widgets/landing-preview/landing-preview.types'
import { useNavigationListStore } from '../../stores/useNavigationListStore'
import { useCan } from '@/features/auth/hooks/usePermission'
import { DateTimeUI2 } from '@/shared/ui/datetime_ui2/datetime_ui2'

export function NavigationDetail({
  id,
}: {
  id: string
}) {
  const router = useRouter()

  const canEdit = useCan('navigations.update')

  const {
    currentItem,
    items,
    setCurrentItem,
  } = useNavigationListStore()

  useEffect(() => {
    if (!currentItem || String(currentItem.id) !== id) {
      const found = items.find(
        (i) => String(i.id) === id,
      )

      if (found) {
        setCurrentItem(found)
      } else {
        router.replace('/navigations')
      }
    }
  }, [id, currentItem, items, router, setCurrentItem])

  const item =
    currentItem && String(currentItem.id) === id
      ? currentItem
      : null

  usePreviewOnView(
    item?.id,
    (): PreviewPayload => ({
      entity: 'navigation',
      id: item!.id,
      fields: {
        navigation_name: item!.name,
        navigation_url: item!.url ?? '',
        navigation_order: item!.order ?? 9999,
        navigation_state: item!.stateValue === 1,
      },
    }),
  )

  if (!item) {
    return (
      <div className="flex min-h-28 w-full max-w-2xl items-center justify-center rounded-xl border bg-card">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          <span>Cargando navegación...</span>
        </div>
      </div>
    )
  }

  const stateOpt = getVisibilityStateOption(
    item.stateValue,
  )

  const isVisible = item.stateValue === 1

  const VisibilityIcon = isVisible
    ? Globe
    : GlobeLock

  const handleEdit = () => {
    NProgress.start()
    router.push(`/navigations/edit/${item.id}`)
  }

  return (
    <div className="w-full min-w-0 max-w-2xl">
      <article className="overflow-hidden rounded-xl border bg-card text-card-foreground">

        {/* CABECERA */}

        <header className="flex flex-wrap items-center gap-3 px-4 py-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border bg-muted/50">
            <Navigation2
              className="size-5"
              strokeWidth={1.7}
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">
              Elemento de navegación
            </p>

            <h2 className="mt-0.5 break-words text-xl font-semibold leading-tight tracking-tight">
              {item.name}
            </h2>
          </div>

          {canEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="ml-auto shrink-0 gap-1.5"
            >
              <Pencil className="size-3.5" />
              Editar
            </Button>
          )}
        </header>

        {/* CONFIGURACIÓN */}

        <section className="space-y-3 border-t px-4 py-3">
          {/* <div className="flex items-center gap-2">
            <Settings2 className="size-4 text-muted-foreground" />

            <h3 className="text-sm font-semibold">
              Configuración de navegación
            </h3>
          </div> */}

          {/* URL */}

          <div className="min-w-0 space-y-1 rounded-lg border bg-muted/30 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Link2 className="size-3.5 shrink-0" />
              Ruta de navegación
            </div>

            <code
              title={item.url || undefined}
              className="block break-all text-sm font-medium"
            >
              {item.url || 'Sin URL configurada'}
            </code>
          </div>

          {/* ORDEN Y VISIBILIDAD */}

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] items-start gap-x-4 gap-y-3">

            {/* POSICIÓN */}

            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background">
                <ListOrdered className="size-5 text-muted-foreground" />
              </div>

              <div className="min-w-0 space-y-0.5">
                <p className="text-xs text-muted-foreground">
                  Posición en el menú
                </p>

                <p className="text-lg font-semibold leading-none tabular-nums">
                  {item.order != null
                    ? String(item.order).padStart(2, '0')
                    : '—'}
                </p>
              </div>
            </div>

            {/* VISIBILIDAD WEB */}

            <div
              className="flex min-w-0 items-center gap-2.5"
              title={
                isVisible
                  ? 'Visible en la página web pública'
                  : 'Oculto en la página web pública'
              }
            >
              <div
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-lg',
                  isVisible
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                <VisibilityIcon
                  className="size-5"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0 space-y-0.5">
                <p className="text-xs text-muted-foreground">
                  Visibilidad
                </p>

                <p
                  className={cn(
                    'text-sm font-semibold',
                    isVisible
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-muted-foreground',
                  )}
                >
                  {stateOpt.label}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* INFORMACIÓN DEL REGISTRO */}

        <section className="space-y-3 border-t bg-muted/15 px-4 py-3">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-muted-foreground" />

            <h3 className="text-sm font-semibold">
              Información del registro
            </h3>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] items-start gap-x-4 gap-y-3">
            <DateTimeUI2
              label="Creado el"
              value={item.createdAt}
            />

            <DateTimeUI2
              label="Última actualización"
              value={item.updatedAt}
            />
          </div>
        </section>
      </article>
    </div>
  )
}