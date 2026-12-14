import { request, type RequestOptions } from './client'
import type { TitleDTO, EpisodeDTO, CreditDto, PopularActorRow, Page, Pagination } from './types'

export function listTitles(query: Pagination = {}, options?: RequestOptions) {
  return request<Page<TitleDTO>>('/api/titles', { ...options, query })
}

export function getTitle(id: string, options?: RequestOptions) {
  return request<TitleDTO>(`/api/titles/${encodeURIComponent(id)}`, options)
}

export function getTitleCredits(id: string, options?: RequestOptions) {
  return request<CreditDto[]>(`/api/titles/${encodeURIComponent(id)}/credits`, options)
}

export function getTitleEpisodes(id: string, options?: RequestOptions) {
  return request<EpisodeDTO[]>(`/api/titles/${encodeURIComponent(id)}/episodes`, options)
}

export function getPopularActors(id: string, options?: RequestOptions) {
  return request<PopularActorRow[]>(`/api/titles/${encodeURIComponent(id)}/actors`, options)
}
