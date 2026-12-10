import { request, type RequestOptions } from './client'
import type { BookmarkRow, RatingHistoryRow, SearchHistoryRow } from './types'

export interface Credentials {
  username: string
  password: string
}

export interface UserProfile {
  uri: string
  username: string
  bookmarksUri: string
  searchHistoryUri: string
  ratingHistoryUri: string
}

export function signIn(credentials: Credentials, options?: RequestOptions) {
  return request<{ token: string }>('/api/auth/login', { ...options, method: 'POST', body: credentials })
}

export function signUp(credentials: Credentials, options?: RequestOptions) {
  return request<UserProfile>('/api/users', { ...options, method: 'POST', body: credentials })
}

export function getUser(id: number, token: string, options?: RequestOptions) {
  return request<UserProfile>(`/api/users/${id}`, { ...options, token })
}

export function updateUsername(id: number, username: string, token: string, options?: RequestOptions) {
  return request<UserProfile>(`/api/users/${id}`, { ...options, method: 'PATCH', token, body: { username } })
}

export function deleteUser(id: number, token: string, options?: RequestOptions) {
  return request<void>(`/api/users/${id}`, { ...options, method: 'DELETE', token })
}

export function saveRating(userId: number, id: string, score: number, token: string, options?: RequestOptions) {
  return request<void>(`/api/users/${userId}/ratings/${encodeURIComponent(id)}`, { ...options, method: 'PUT', token, body: { score } })
}

export function getBookmarks(token: string, options?: RequestOptions) {
  return request<BookmarkRow[]>('/api/bookmarks', { ...options, token })
}

export function addBookmark(kind: 'titles' | 'people', id: string, token: string, options?: RequestOptions) {
  return request<{ bookmark_id: number }>(`/api/bookmarks/${kind}/${encodeURIComponent(id)}`, { ...options, method: 'POST', token })
}

export function deleteBookmark(id: number, token: string, options?: RequestOptions) {
  return request<void>(`/api/bookmarks/${id}`, { ...options, method: 'DELETE', token })
}

export function getRatingHistory(token: string, options?: RequestOptions) {
  return request<RatingHistoryRow[]>('/api/history/ratings', { ...options, token })
}

export function getSearchHistory(token: string, options?: RequestOptions) {
  return request<SearchHistoryRow[]>('/api/history/search', { ...options, token })
}
