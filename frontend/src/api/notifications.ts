import { apiFetch } from './client'
import type { NotificationResponse, UnreadNotificationsResponse } from '../types/api'

export function listNotifications(
  unreadOnly = false,
  page = 0,
  size = 20,
): Promise<NotificationResponse[]> {
  const params = new URLSearchParams({
    unreadOnly: String(unreadOnly),
    page: String(page),
    size: String(size),
  })
  return apiFetch<NotificationResponse[]>(`/api/v1/notifications?${params}`)
}

export function getUnreadCount(): Promise<UnreadNotificationsResponse> {
  return apiFetch<UnreadNotificationsResponse>('/api/v1/notifications/unread-count')
}

export function markNotificationRead(notificationId: number): Promise<NotificationResponse> {
  return apiFetch<NotificationResponse>(`/api/v1/notifications/${notificationId}/read`, {
    method: 'PATCH',
  })
}

export function markAllNotificationsRead(): Promise<void> {
  return apiFetch<void>('/api/v1/notifications/read-all', {
    method: 'PATCH',
  })
}
