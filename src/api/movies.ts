import { request, type RequestOptions } from './client'
import type { TitleDTO, EpisodeDTO, CreditDto, PopularActorRow, Page, Pagination } from './types'

export function listTitles(query: Pagination & { genre?: string; ranking?: 'movie' | 'tv' | 'trending' } = {}, options?: RequestOptions) {
  return request<Page<TitleDTO> & { ranking?: 'movie' | 'tv' | 'trending' }>('/api/titles', { ...options, query })
}

export function getTitle(id: string, options?: RequestOptions) {
  return request<TitleDTO>(`/api/titles/${encodeURIComponent(id)}`, options)
}

export async function getTitleCredits(id: string, options?: RequestOptions) {
  const credits: CreditDto[] = []
  for (let page = 1; ; page++) {
    const result = await request<Page<CreditDto> | CreditDto[]>(`/api/titles/${encodeURIComponent(id)}/credits`, {
      ...options, query: { page, pageSize: 100 },
    })
    if (Array.isArray(result)) return result
    credits.push(...result.items)
    if (!result.hasNextPage) return credits
  }
}

export function getTitleEpisodes(id: string, options?: RequestOptions) {
  return request<EpisodeDTO[]>(`/api/titles/${encodeURIComponent(id)}/episodes`, options)
}

export function getPopularActors(id: string, options?: RequestOptions) {
  return request<PopularActorRow[]>(`/api/titles/${encodeURIComponent(id)}/actors`, options)
}
