import { request, type RequestOptions } from './client'
import type { TitleDTO, CreditDto, PopularActorRow, Page, Pagination } from './types'

export function listTitles(query: Pagination & { ranking?: 'movie' | 'tv' } = {}, options?: RequestOptions) {
  return request<Page<TitleDTO> & { ranking?: 'movie' | 'tv' }>('/api/titles', { ...options, query })
}

export function getTitle(id: string, options?: RequestOptions) {
  return request<TitleDTO>(`/api/titles/${encodeURIComponent(id)}`, options)
}

export function getTitleCredits(id: string, options?: RequestOptions) {
  return request<CreditDto[]>(`/api/titles/${encodeURIComponent(id)}/credits`, options)
}

export function getPopularActors(id: string, options?: RequestOptions) {
  return request<PopularActorRow[]>(`/api/titles/${encodeURIComponent(id)}/actors`, options)
}
