import { apiFetch, setAccessToken } from './client'
import type { TokensResponse, UserRegistrationRequest, UserResponse } from '../types/api'

export async function register(data: UserRegistrationRequest): Promise<UserResponse> {
  return apiFetch<UserResponse>('/api/v1/users/registration', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function login(email: string, password: string): Promise<TokensResponse> {
  const credentials = btoa(`${email}:${password}`)
  const response = await fetch('/api/users/login/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
    },
    credentials: 'include',
  })

  if (!response.ok) {
    throw new Error('Неверный email или пароль')
  }

  const tokens = (await response.json()) as TokensResponse
  setAccessToken(tokens.accessToken)
  return tokens
}

export async function logout(): Promise<void> {
  try {
    await apiFetch<void>('/auth/logout', { method: 'POST' })
  } finally {
    setAccessToken(null)
  }
}

export async function getCurrentUser(): Promise<UserResponse> {
  return apiFetch<UserResponse>('/api/v1/users/me')
}
