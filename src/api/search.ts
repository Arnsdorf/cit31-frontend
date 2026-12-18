import { request, type RequestOptions } from './client'
import type { BestMatchSearchRow, Page, RelatedWordRow, SearchResultRow, SimilarMovieRow, WeightedSearchRow } from './types'

export type SearchFilters = Partial<Record<'title' | 'plot' | 'character' | 'person', string>>

export function searchTitles(title: string, options?: RequestOptions, suggestion = false) {
  return request<Page<SearchResultRow> | SearchResultRow[]>('/api/search/titles', { ...options, query: { title, suggestion: suggestion ? 'true' : undefined } })
    .then(data => Array.isArray(data) ? data : data.items)
}

export function searchWithFilters(query: SearchFilters, token: string, options?: RequestOptions) {
  return request<SearchResultRow[]>('/api/search/structured', { ...options, query, token })
}

export function searchWeighted(words: string[], options?: RequestOptions) {
  return request<WeightedSearchRow[]>('/api/search/weighted', { ...options, query: { words: words.join(',') } })
}

export function getSimilarTitles(id: string, limit?: number, options?: RequestOptions) {
  return request<SimilarMovieRow[]>(`/api/search/similar/${encodeURIComponent(id)}`, { ...options, query: { limit } })
}

export function searchExactWords(words: string[], options?: RequestOptions) {
  return request<SearchResultRow[]>('/api/word-search/exact', { ...options, query: { words: words.join(',') } })
}

export function searchBestWordMatch(words: string[], options?: RequestOptions) {
  return request<BestMatchSearchRow[]>('/api/word-search/best', { ...options, query: { words: words.join(',') } })
}

export function getRelatedWords(words: string[], limit?: number, options?: RequestOptions) {
  return request<RelatedWordRow[]>('/api/word-search/related', { ...options, query: { words: words.join(','), limit } })
}
