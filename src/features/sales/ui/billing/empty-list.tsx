import type { ReactNode } from 'react'
import { FileSearch } from 'lucide-react'

interface EmptyListProps {
  title: string
  description: string
  action?: ReactNode
}

/** Mensaje dentro de una tabla que no tiene filas. */
export function EmptyList({ title, description, action }: EmptyListProps) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
      <div className="bg-muted flex size-11 items-center justify-center rounded-full">
        <FileSearch className="text-muted-foreground size-5" />
      </div>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-muted-foreground max-w-md text-sm">{description}</p>
      {action}
    </div>
  )
}
