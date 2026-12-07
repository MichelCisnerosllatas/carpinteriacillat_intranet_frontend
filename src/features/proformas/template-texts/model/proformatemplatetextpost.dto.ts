import type { ProformaTemplateTextApiItem } from './proformatemplatetextget.dto'

export type ProformaTemplateTextPostRequestDto = {
  template_id: number
  key: string
  title?: string
  content?: string
  visible?: number
  order?: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  pdftemplatetext_created_at?: string
}

export type ProformaTemplateTextPostResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProformaTemplateTextApiItem
  errors?: Record<string, string[]>
}
