const origin = (import.meta.env.VITE_API_ORIGIN?.trim() || 'http://localhost:3000').replace(/\/+$/, '')

export interface RequestOptions {
  signal?: AbortSignal
}

interface ApiOptions extends RequestOptions {
  token?: string
  method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  query?: Record<string, string | number | undefined>
  body?: object
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function request<T>(path: `/api/${string}`, options: ApiOptions = {}): Promise<T> {
  const url = new URL(origin + path)
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value))
  }

  const headers = new Headers({ Accept: 'application/json' })
  if (options.token) headers.set('Authorization', `Bearer ${options.token}`)
  if (options.body) headers.set('Content-Type', 'application/json')

  const response = await fetch(url, {
    method: options.method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
    redirect: 'error',
  })

  if (response.status === 204) return undefined as T

  let payload: unknown
  try {
    payload = await response.json()
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new ApiError(response.status, response.ok ? 'API-svaret er ikke gyldig JSON.' : `HTTP ${response.status}`)
  }

  if (!response.ok) {
    const details = payload as { message?: unknown; error?: unknown } | null
    const message = details?.message ?? details?.error
    throw new ApiError(response.status, typeof message === 'string' ? message : `HTTP ${response.status}`)
  }

  return payload as T
}

export function checkDatabase(options?: RequestOptions) {
  return request<{ connected: number }>('/api/health/db', options)
}
