'use client'

import { Server } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import type { MediaSetting } from '../data/schema'

const formatMb = (value: number | null) => (value == null ? 'Sin límite' : `${value} MB`)

/** Límites del servidor (php.ini / nginx). Solo lectura. */
export function ServerLimitsCard({ setting }: { setting: MediaSetting }) {
  const rows: Array<[string, string, string]> = [
    ['Tamaño máximo por archivo', 'upload_max_filesize', formatMb(setting.serverUploadMaxMb)],
    ['Tamaño máximo por envío', 'post_max_size', formatMb(setting.serverPostMaxMb)],
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Server className="size-4" />Límites del servidor</CardTitle>
        <CardDescription>
          Los define el hosting (en <code className="text-xs">php.ini</code>: <code className="text-xs">upload_max_filesize</code> y{' '}
          <code className="text-xs">post_max_size</code>; si hay nginx, también <code className="text-xs">client_max_body_size</code>).
          No se cambian desde aquí: si necesitas subir archivos más grandes, pídelo a quien administra el servidor.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-sm">
        {rows.map(([label, key, value]) => (
          <div key={key} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="flex flex-col">
                <span className="text-muted-foreground">{label}</span>
                <code className="text-[11px] text-muted-foreground/80">{key}</code>
              </span>
              <span className="font-medium">{value}</span>
            </div>
            <Separator />
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 rounded-md bg-muted/60 p-2">
          <span className="flex flex-col">
            <span className="font-medium">Máximo real</span>
            <span className="text-xs text-muted-foreground">El menor de los dos: ningún archivo puede pasar de aquí.</span>
          </span>
          <span className="text-base font-semibold">{formatMb(setting.serverEffectiveMaxMb)}</span>
        </div>
      </CardContent>
    </Card>
  )
}
