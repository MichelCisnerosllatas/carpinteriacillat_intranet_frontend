'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { TemplateTextsManager } from '@/features/proformas/template-texts'

export function TextsTab({ templateId }: { templateId: number | null }) {
  return (
    <Card className="gap-4 py-4">
      <CardHeader>
        <CardTitle className="text-sm">Textos de la plantilla</CardTitle>
      </CardHeader>
      <CardContent>
        <TemplateTextsManager templateId={templateId} />
      </CardContent>
    </Card>
  )
}
