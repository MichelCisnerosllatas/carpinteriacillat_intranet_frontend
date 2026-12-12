import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Can } from '@/features/auth/ui/can'

/** Botón de la cabecera del banco de videos. */
export function VideosPrimaryButtons() {
  return (
    <div className="flex flex-wrap gap-2">
      {/* Solo si tiene permiso de crear (ver ROLES_Y_PERMISOS.md) */}
      <Can permission="videos.create">
        <Button asChild className="space-x-1">
          <Link href="/videos/create"><Plus size={18} /><span>Agregar video</span></Link>
        </Button>
      </Can>
    </div>
  )
}
