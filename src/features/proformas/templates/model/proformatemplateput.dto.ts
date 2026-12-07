import type { ProformaTemplateApiItem } from './proformatemplate-api-item.dto'
import type { ProformaTemplatePostRequestDto } from './proformatemplatepost.dto'

export type ProformaTemplatePutRequestDto = Omit<
  ProformaTemplatePostRequestDto,
  'pdftemplate_created_at'
> & {
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  pdftemplate_updated_at?: string
}

export type ProformaTemplatePutResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProformaTemplateApiItem
  errors?: Record<string, string[]>
}
