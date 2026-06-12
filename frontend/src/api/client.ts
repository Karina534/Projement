import type { ApiError } from '../types/api'

export class ApiRequestError extends Error {
  status: number
  validationErrors: Record<string, string>

  constructor(status: number, message: string, validationErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.validationErrors = validationErrors
  }
}

let accessToken: string | null = sessionStorage.getItem('accessToken')
let refreshPromise: Promise<string | null> | null = null

export function getAccessToken(): string | null {
  return accessToken
}

export function setAccessToken(token: string | null): void {
  accessToken = token
  if (token) {
    sessionStorage.setItem('accessToken', token)
  } else {
    sessionStorage.removeItem('accessToken')
  }
}

async function parseError(response: Response): Promise<ApiRequestError> {
  try {
    const body = (await response.json()) as ApiError
    return new ApiRequestError(
      response.status,
      body.error || response.statusText,
      body.validationErrors ?? {},
    )
  } catch {
    return new ApiRequestError(response.status, response.statusText)
  }
}

async function refreshAccessToken(): Promise<string | null> {
  const response = await fetch('/auth/refresh/token', {
    method: 'POST',
    credentials: 'include',
  })

  if (!response.ok) {
    setAccessToken(null)
    return null
  }

  const data = (await response.json()) as { accessToken: string }
  setAccessToken(data.accessToken)
  return data.accessToken
}

async function getValidToken(): Promise<string | null> {
  if (accessToken) {
    return accessToken
  }
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const token = await getValidToken()
  const headers = new Headers(options.headers)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  })

  if (response.status === 401 && retry && !path.includes('/login/token')) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      return apiFetch<T>(path, options, false)
    }
    throw new ApiRequestError(401, 'Требуется авторизация')
  }

  if (response.status === 204) {
    return undefined as T
  }

  if (!response.ok) {
    throw await parseError(response)
  }

  return response.json() as Promise<T>
}
