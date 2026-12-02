import { toNumber } from '@/shared/ui/dashboard'
import type { ReportChartDto } from '../model/report.dto'

// Un gráfico "tiene datos" si alguna de sus series tiene un valor distinto de 0.
// Los gráficos sin datos no se pintan (así no quedan cajas vacías).
export function chartHasData(chart: ReportChartDto): boolean {
  return chart.data.some((row) => chart.series.some((s) => toNumber(row[s.key]) !== 0))
}
