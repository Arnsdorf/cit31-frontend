import { request, type RequestOptions } from './client'
import type {
  BookmarkRow,
  RatingHistoryRow,
  SearchHistoryRow,
  Page,
  Pagination
} from './types';

export interface Credentials {
  username: string
  password: string
}

export interface UserProfile {
  uri: string
  username: string
  hideAdultContent?: boolean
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

export function updateContentPreference(id: number, hideAdultContent: boolean, token: string) {
  return request<UserProfile>(`/api/users/${id}`, { method: 'PATCH', token, body: { hideAdultContent } })
}

export function deleteUser(id: number, token: string, options?: RequestOptions) {
  return request<void>(`/api/users/${id}`, { ...options, method: 'DELETE', token })
}

export function saveRating(userId: number, id: string, score: number, token: string, options?: RequestOptions) {
  return request<void>(`/api/users/${userId}/ratings/${encodeURIComponent(id)}`, { ...options, method: 'PUT', token, body: { score } })
}

async function getProfilePage<T>(
  path: `/api/${string}`, token: string, options: RequestOptions | undefined, query: Pagination,
): Promise<Pick<Page<T>, 'items' | 'hasNextPage'>> {
  const data = await request<T[] | Page<T>>(path, { ...options, token, query })
  // The original endpoints return the full list and ignore pagination.
  if (Array.isArray(data)) {
    const { page = 1, pageSize = data.length } = query
    const start = (page - 1) * pageSize
    return { items: data.slice(start, start + pageSize), hasNextPage: start + pageSize < data.length }
  }
  if (!Array.isArray(data?.items)) throw new Error(`Invalid list response from ${path}`)
  return { items: data.items, hasNextPage: data.hasNextPage ?? !!data.nextPageUri }
}

export function getBookmarks(token: string, options?: RequestOptions, query: Pagination = {}) {
  return getProfilePage<BookmarkRow>('/api/bookmarks', token, options, query)
}

export async function findBookmarkId(kind: 'titles' | 'people', id: string, token: string, signal: AbortSignal) {
  const field = kind === 'titles' ? 'tconst' : 'nconst'
  for (let page = 1; ; page++) {
    const { items, hasNextPage } = await getBookmarks(token, { signal }, { page, pageSize: 100 })
    const match = items.find(row => row[field] === id)
    if (match) return match.bookmark_id
    if (!hasNextPage) return null
  }
}

export function addBookmark(kind: 'titles' | 'people', id: string, token: string, options?: RequestOptions) {
  return request<{ bookmark_id: number }>(`/api/bookmarks/${kind}/${encodeURIComponent(id)}`, { ...options, method: 'POST', token })
}

export function deleteBookmark(id: number, token: string, options?: RequestOptions) {
  return request<void>(`/api/bookmarks/${id}`, { ...options, method: 'DELETE', token })
}

export function getRatingHistory(token: string, options?: RequestOptions, query: Pagination = {}) {
  return getProfilePage<RatingHistoryRow>('/api/history/ratings', token, options, query)
}

export async function getTitleRating(titleId: string, token: string, signal: AbortSignal) {
  for (let page = 1; ; page++) {
    const { items, hasNextPage } = await getRatingHistory(token, { signal }, { page, pageSize: 100 })
    const rating = items.find(row => row.tconst === titleId)
    if (rating) return rating.score
    if (!hasNextPage) return 0
  }
}

export function getSearchHistory(token: string, options?: RequestOptions, query: Pagination = {}) {
  return getProfilePage<SearchHistoryRow>('/api/history/search', token, options, query)
}

//Im trying to get the username with the token payload. We're using this approach to
// reuse our existing backend endpoint without introducing another library or modifying the backend.//
export function getUserIdFromToken(token: string): number {
  const encodedPayload = token.split(".")[1];

  const payload = JSON.parse(
      atob(encodedPayload.replace(/-/g, "+").replace(/_/g, "/"))
  );

  if (!Number.isSafeInteger(payload.userId)) {
    throw new Error("Invalid user ID");
  }

  return payload.userId;
}
