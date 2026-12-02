'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import type { ReportKey } from '../model/report.dto'
import { reportPermission } from './report-permission'

export type ReportBlocks = {
  kpis: boolean
  charts: boolean
  table: boolean
  detail: boolean
  /**
   * Exportar exige report_<slug>.export (independiente de ver) y además que el rol tenga
   * kpis o table: sin ninguno el backend responde 403 "No hay nada que exportar".
   */
  export: boolean
}

// Bloques del reporte que el rol puede ver (report_<slug>.kpis / charts / table / detail / export).
// El backend ya los manda vacíos sin permiso; aquí además no se pintan ni se ofrecen.
export function useReportBlocks(report: ReportKey): ReportBlocks {
  const kpis = useCan(reportPermission(report, 'kpis'))
  const charts = useCan(reportPermission(report, 'charts'))
  const table = useCan(reportPermission(report, 'table'))
  const detail = useCan(reportPermission(report, 'detail'))
  const canExport = useCan(reportPermission(report, 'export'))

  return { kpis, charts, table, detail, export: canExport && (kpis || table) }
}
