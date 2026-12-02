import { reportUsesFilter, REPORTS, type ReportFilterKey } from '../data/reports.config'
import { PAYMENT_METHOD_OPTIONS, PROJECT_TYPE_OPTIONS, findOption, type ReportOption } from '../data/report-options'
import type { ReportChartDto, ReportKey } from '../model/report.dto'

// Las donas por estado / método / tipo traen `key` en cada punto (contrato §4): con ese valor se
// puede filtrar el MISMO reporte. Aquí se decide qué filtro corresponde a cada gráfico.

/** Campos del store que se pueden cambiar desde un gráfico. */
export type ChartFilterStateKey = 'status' | 'paymentMethod' | 'projectType'

type ChartFilterRule = {
  /** Filtro del reporte que debe admitir (si no lo admite, no se ofrece). */
  filter: ReportFilterKey
  /** Campo del store que se cambia. */
  stateKey: ChartFilterStateKey
  options: (report: ReportKey) => ReportOption[]
}

const CHART_FILTER_RULES: Record<string, ChartFilterRule> = {
  by_status: { filter: 'status', stateKey: 'status', options: (report) => REPORTS[report].statusOptions ?? [] },
  by_method: { filter: 'payment_method', stateKey: 'paymentMethod', options: () => PAYMENT_METHOD_OPTIONS },
  by_project_type: { filter: 'project_type', stateKey: 'projectType', options: () => PROJECT_TYPE_OPTIONS },
}

export type ChartFilterTarget = {
  stateKey: ChartFilterStateKey
  /** Puntos que se pueden usar como filtro: valor válido para el backend + etiqueta del gráfico. */
  items: ReportOption[]
}

/** null = el gráfico no sirve como filtro en este reporte. */
export function getChartFilterTarget(report: ReportKey, chart: ReportChartDto): ChartFilterTarget | null {
  const rule = CHART_FILTER_RULES[chart.key]
  if (!rule || !reportUsesFilter(report, rule.filter)) return null

  const options = rule.options(report)
  const items = chart.data
    .map((point) => {
      // Solo valores que el backend acepta (otro `status` respondería 422).
      const option = findOption(options, typeof point.key === 'string' ? point.key : null)
      return option ? { value: option.value, label: String(point[chart.x_key] ?? option.label) } : null
    })
    .filter((item): item is ReportOption => item !== null)

  if (items.length === 0) return null
  return { stateKey: rule.stateKey, items }
}
