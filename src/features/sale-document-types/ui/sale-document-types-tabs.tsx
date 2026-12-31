'use client'

import Link from 'next/link'
import { FileType, Hash, Tags } from 'lucide-react'
import { Can } from '@/features/auth/ui/can'
import { Button } from '@/shared/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { SaleDocumentTypesTable } from './list/sale-document-types-table'
import { SeriesSection } from './series/series-section'

/** Dos pestañas: el catálogo de tipos de comprobante, y sus series con la numeración. */
export function SaleDocumentTypesTabs() {
  return (
    <Tabs defaultValue="types" className="flex-1 gap-4">
      <TabsList>
        <TabsTrigger value="types">
          <FileType />
          Tipos de comprobante
        </TabsTrigger>
        <TabsTrigger value="series">
          <Hash />
          Series y numeración
        </TabsTrigger>
      </TabsList>

      <TabsContent value="types" className="flex flex-col gap-4">
        {/* Solo si tiene permiso de crear (ver ROLES_Y_PERMISOS.md) */}
        <Can permission="sale_document_types.create">
          <Button asChild size="sm" className="self-end">
            <Link href="/sale-document-types/create">
              <Tags className="size-4" />
              Nuevo Tipo
            </Link>
          </Button>
        </Can>
        <SaleDocumentTypesTable />
      </TabsContent>

      <TabsContent value="series" className="flex flex-col gap-4">
        <SeriesSection />
      </TabsContent>
    </Tabs>
  )
}
