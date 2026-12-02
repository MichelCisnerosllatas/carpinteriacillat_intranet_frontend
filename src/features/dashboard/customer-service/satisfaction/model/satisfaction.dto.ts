import type { DashboardMonthPointBaseDto, DateDto, PercentDto } from '../../../shared/model/dashboard-common.dto'
import type { PageBlock } from '../../../shared/model/dashboard-page.dto'
import type { CustomerServicePageHeaderDto } from '../../customer-service-common.dto'

// GET /v1/intranet/dashboard/customer-service/satisfaction — "Satisfacción del cliente" (contrato V4 §5.13).

export type RatingKpisDto = {
  /** null = sin opiniones (nunca "0 estrellas"). */
  average: number | null
  count: number
  rating_sum: number | null
  scale: number
  criteria: string
}

export type TestimonyRatingItemDto = {
  rating: number
  label: string
  count: number
  pct: PercentDto
}

export type TestimoniesByRatingDto = {
  criteria: string
  total_count: number
  items: TestimonyRatingItemDto[]
}

export type RatingMonthDto = DashboardMonthPointBaseDto & {
  count: number | null
  average: number | null
}

export type RatingsMonthlyDto = {
  year: number
  scale: number
  months: RatingMonthDto[]
}

export type RecentTestimonyDto = {
  id: number
  name: string
  city: string | null
  rating: number
  message: string
  created_at: DateDto
}

export type TestimoniesRecentDto = {
  limit: number
  items: RecentTestimonyDto[]
}

export type CustomerServiceSatisfactionPageDto = CustomerServicePageHeaderDto & {
  rating_kpis?: PageBlock<RatingKpisDto>
  testimonies_by_rating?: PageBlock<TestimoniesByRatingDto>
  ratings_monthly?: PageBlock<RatingsMonthlyDto>
  testimonies_recent?: PageBlock<TestimoniesRecentDto>
}
