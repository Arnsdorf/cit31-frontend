import { request, type RequestOptions } from './client'
import type { CoPlayerDto, PersonDto, PersonSearchRow, Page, Pagination } from './types'

export function getPersonId(uri: string) {
  return /(?:^|\/)(nm\d+)\/?$/.exec(uri.split(/[?#]/, 1)[0])?.[1]
}

export function listPeople(query: Pagination = {}, options?: RequestOptions) {
  return request<Page<PersonDto>>('/api/people', { ...options, query })
}

export function getPerson(id: string, options?: RequestOptions) {
  return request<PersonDto>(`/api/people/${encodeURIComponent(id)}`, options)
}

export function searchPeople(name: string, options?: RequestOptions) {
  return request<Page<PersonSearchRow> | PersonSearchRow[]>('/api/people/search', { ...options, query: { name } })
    .then(data => Array.isArray(data) ? data : data.items)
}

export function getCoPlayers(id: string, query: Pagination = {}, options?: RequestOptions) {
  return request<Page<CoPlayerDto>>(`/api/people/${encodeURIComponent(id)}/co-players`, { ...options, query })
}

export function getPersonWords(id: string, options?: RequestOptions) {
  return request<Page<{ word: string; frequency: number }>>(`/api/people/${encodeURIComponent(id)}/words`, options)
    .then(page => page.items)
}
