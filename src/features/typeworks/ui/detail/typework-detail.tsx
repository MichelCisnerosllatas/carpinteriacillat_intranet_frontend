'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import NProgress from 'nprogress'

import {
  Pencil,
  Shapes,
  CalendarDays,
  KeyRound,
  Hammer,
  ArrowUpRight,
  CircleCheck,
  CircleX,
  Loader2,
} from 'lucide-react'

import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/lib/utils'
import { getStateOption } from '@/shared/config/entity-states'
import { useTypeWorkListStore } from '../../stores/useTypeWorkListStore'
import { useCan } from '@/features/auth/hooks/usePermission'
import { DateTimeDetail } from '@/shared/ui/date-time-detail'

export function TypeWorkDetail({ id }: { id: string }) {
  const router = useRouter()
  const canEdit = useCan('type_works.update')

  const {
    currentItem,
    items,
    setCurrentItem,
  } = useTypeWorkListStore()

  useEffect(() => {
    if (!currentItem || String(currentItem.id) !== id) {
      const found = items.find(
        (i) => String(i.id) === id,
      )

      if (found) {
        setCurrentItem(found)
      } else {
        router.replace('/typeworks')
      }
    }
  }, [id, currentItem, items, router, setCurrentItem])

  const item = currentItem && String(currentItem.id) === id ? currentItem : null

  if (!item) {
    return (
      <div className="flex min-h-24 w-full max-w-2xl items-center justify-center rounded-xl border bg-card">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          <span>Cargando tipo de trabajo...</span>
        </div>
      </div>
    )
  }

  const stateOpt = getStateOption(item.stateValue);
  const isActive = item.stateValue === 1;
  const StateIcon = isActive ? CircleCheck : CircleX;

  const handleEdit = () => {
    NProgress.start()
    router.push(`/typeworks/edit/${item.id}`)
  }

  return (
    <div className="w-full min-w-0 max-w-2xl">
      <article className="overflow-hidden rounded-xl border bg-card text-card-foreground">

        {/* CABECERA */}

        <header className="space-y-3 px-4 py-3">

          <div className="flex flex-wrap items-center gap-3">

            {/* Icono */}

            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border bg-muted/50">
              <Shapes
                className="size-5 text-muted-foreground"
                strokeWidth={1.7}
              />
            </div>

            {/* Nombre */}

            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">
                Tipo de trabajo
              </p>

              <h2 className="mt-0.5 break-words text-xl font-semibold leading-tight tracking-tight">
                {item.name}
              </h2>
            </div>

            {/* Editar */}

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
          </div>

          {/* CLAVE Y ESTADO */}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">

            {item.key && (
              <span
                title="Clave interna del tipo de trabajo"
                className="inline-flex max-w-full items-center gap-1.5 rounded-md border bg-muted/50 px-2 py-1 font-mono text-xs text-muted-foreground"
              >
                <KeyRound className="size-3.5 shrink-0" />

                <span className="min-w-0 break-all">
                  {item.key}
                </span>
              </span>
            )}

            <div
              className={cn(
                'inline-flex items-center gap-1.5 text-xs font-medium',
                stateOpt.badge,
                'border-0 bg-transparent px-0 py-0',
              )}
            >
              <StateIcon
                className="size-4 shrink-0"
                strokeWidth={1.8}
                aria-hidden="true"
              />

              {stateOpt.label}
            </div>
          </div>

          {/* DESCRIPCIÓN */}

          {item.description?.trim() && (
            <div className="space-y-1">
              <h3 className="text-xs font-medium text-muted-foreground">
                Descripción
              </h3>

              <p className="whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          )}
        </header>

        {/* TRABAJOS RELACIONADOS */}

        <section className="space-y-2 border-t px-4 py-3">

          <h3 className="text-xs font-medium text-muted-foreground">
            Trabajos relacionados
          </h3>

          <Link
            href={`/web-works?typework_key=${encodeURIComponent(item.key)}`}
            className={cn(
              'group flex min-w-0 flex-wrap items-center gap-3',
              'rounded-lg border bg-muted/20 p-2.5',
              'transition-colors duration-200',
              'hover:border-primary/40 hover:bg-muted/50',
              'focus-visible:outline-none',
              'focus-visible:ring-2 focus-visible:ring-ring',
            )}
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background">
              <Hammer
                className="size-5 text-muted-foreground"
                strokeWidth={1.7}
              />
            </div>

            <div className="min-w-0 flex-1 basis-[120px]">
              <p className="text-2xl font-semibold leading-none tracking-tight tabular-nums">
                {item.webWorksCount}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {item.webWorksCount === 1
                  ? 'Trabajo en la galería'
                  : 'Trabajos en la galería'}
              </p>
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
              <span>Ver trabajos</span>

              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </div>
          </Link>
        </section>

        {/* INFORMACIÓN DEL REGISTRO */}

        <section className="space-y-2.5 border-t bg-muted/10 px-4 py-3">

          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-muted-foreground" />

            <h3 className="text-sm font-semibold">
              Información del registro
            </h3>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] items-start gap-x-4 gap-y-3">

            {/* Fecha de creación */}

            <div className="min-w-0 space-y-1">
              <p className="text-xs text-muted-foreground">
                Creado el
              </p>

              <div className="min-w-0 break-words text-left [&_*]:!whitespace-normal [&_*]:!text-left [&_*]:!items-start">
                <DateTimeDetail value={item.createdAt} />
              </div>
            </div>

            {/* Fecha de actualización */}

            <div className="min-w-0 space-y-1">
              <p className="text-xs text-muted-foreground">
                Última actualización
              </p>

              <div className="min-w-0 break-words text-left [&_*]:!whitespace-normal [&_*]:!text-left [&_*]:!items-start">
                <DateTimeDetail value={item.updatedAt} />
              </div>
            </div>
          </div>
        </section>
      </article>
    </div>
  )
}

// 'use client'

// import { useEffect } from 'react'
// import { useRouter } from 'next/navigation'
// import Link from 'next/link'
// import { Pencil, Shapes, CalendarDays, KeyRound, Hammer } from 'lucide-react'
// import { Badge } from '@/shared/ui/badge'
// import { Button } from '@/shared/ui/button'
// import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
// import { Separator } from '@/shared/ui/separator'
// import { cn } from '@/shared/lib/utils'
// import { getStateOption } from '@/shared/config/entity-states'
// import { useTypeWorkListStore } from '../../stores/useTypeWorkListStore'
// import NProgress from 'nprogress'
// import { useCan } from '@/features/auth/hooks/usePermission'
// import { DateTimeDetail } from '@/shared/ui/date-time-detail'

// export function TypeWorkDetail({ id }: { id: string }) {
//   const router = useRouter()
//   // Solo si tiene permiso de editar (ver ROLES_Y_PERMISOS.md)
//   const canEdit = useCan('type_works.update')
//   const { currentItem, items, setCurrentItem } = useTypeWorkListStore()

//   useEffect(() => {
//     if (!currentItem || String(currentItem.id) !== id) {
//       const found = items.find((i) => String(i.id) === id)
//       if (found) setCurrentItem(found)
//       else router.replace('/typeworks')
//     }
//   }, [id, currentItem, items])

//   const item = currentItem && String(currentItem.id) === id ? currentItem : null
//   if (!item) return <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Cargando...</div>

//   const stateOpt = getStateOption(item.stateValue)

//   return (
//     <div className="flex max-w-lg flex-col gap-4">
//       <Card>
//         <CardContent className="pt-6">
//           <div className="flex items-start gap-4">
//             <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
//               <Shapes className="size-5 text-muted-foreground" />
//             </div>
//             <div className="flex flex-1 flex-col gap-1">
//               <h3 className="text-lg font-semibold">{item.name}</h3>
//               <span className="inline-flex w-fit items-center gap-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
//                 <KeyRound className="size-3" />{item.key}
//               </span>
//               {item.description && <p className="whitespace-pre-line text-sm text-muted-foreground">{item.description}</p>}
//               <Badge variant="outline" className={cn('mt-1 w-fit text-xs', stateOpt.badge)}>{stateOpt.label}</Badge>
//             </div>
//             {canEdit && (
//               <Button variant="outline" size="sm" onClick={() => { NProgress.start(); router.push(`/typeworks/edit/${item.id}`) }}>
//                 <Pencil className="size-4 mr-1" />Editar
//               </Button>
//             )}
//           </div>
//         </CardContent>
//       </Card>

//       <Card>
//         <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Hammer className="size-4" />Galería</CardTitle></CardHeader>
//         <CardContent className="flex items-center justify-between gap-2 text-sm">
//           <span className="text-muted-foreground">Trabajos con este tipo</span>
//           <Link href={`/web-works?typework_key=${encodeURIComponent(item.key)}`}className="font-medium text-primary hover:underline">{item.webWorksCount}</Link>
//         </CardContent>
//       </Card>

//       <Card>
//         <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><CalendarDays className="size-4" />Registro</CardTitle></CardHeader>
//         <CardContent className="flex flex-col gap-2 text-sm">
//           <div className="flex justify-between"><span className="text-muted-foreground">Creado el</span><DateTimeDetail value={item.createdAt} /></div>
//           <Separator />
//           <div className="flex justify-between"><span className="text-muted-foreground">Actualizado</span><DateTimeDetail value={item.updatedAt} /></div>
//         </CardContent>
//       </Card>
//     </div>
//   )
// }
