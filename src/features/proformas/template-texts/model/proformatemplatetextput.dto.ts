import type { ProformaTemplateTextApiItem } from './proformatemplatetextget.dto'

export type ProformaTemplateTextPutRequestDto = {
  template_id?: number
  key: string
  title?: string
  content?: string
  visible?: number
  order?: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  pdftemplatetext_updated_at?: string
}

export type ProformaTemplateTextPutResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProformaTemplateTextApiItem
  errors?: Record<string, string[]>
}
