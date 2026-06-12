import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications'
import { NOTIFICATION_LABELS } from '../types/api'

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function NotificationsPanel() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: unread } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: getUnreadCount,
    refetchInterval: 30_000,
  })

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', 'list'],
    queryFn: () => listNotifications(false, 0, 30),
    enabled: open,
  })

  const markReadMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const markAllMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  return (
    <div className="notifications">
      <button
        type="button"
        className="btn btn-ghost notifications-trigger"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        Уведомления
        {(unread?.unreadCount ?? 0) > 0 && (
          <span className="notifications-badge">{unread?.unreadCount}</span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            className="notifications-backdrop"
            aria-label="Закрыть уведомления"
            onClick={() => setOpen(false)}
          />
          <div className="notifications-dropdown">
            <div className="notifications-header">
              <h3>Уведомления</h3>
              {(unread?.unreadCount ?? 0) > 0 && (
                <button
                  type="button"
                  className="btn btn-link"
                  onClick={() => markAllMutation.mutate()}
                  disabled={markAllMutation.isPending}
                >
                  Прочитать все
                </button>
              )}
            </div>

            {isLoading && <p className="muted">Загрузка…</p>}

            {!isLoading && notifications.length === 0 && (
              <p className="muted notifications-empty">Нет уведомлений</p>
            )}

            <ul className="notifications-list">
              {notifications.map((item) => (
                <li
                  key={item.id}
                  className={`notification-item ${item.readAt ? 'read' : 'unread'}`}
                >
                  <div className="notification-meta">
                    <span className="notification-type">
                      {NOTIFICATION_LABELS[item.type]}
                    </span>
                    <time>{formatDate(item.createdAt)}</time>
                  </div>
                  <strong>{item.title}</strong>
                  <p>{item.message}</p>
                  {item.projectId && (
                    <Link
                      to={`/projects/${item.projectId}/board`}
                      className="notification-link"
                      onClick={() => setOpen(false)}
                    >
                      Открыть проект
                    </Link>
                  )}
                  {!item.readAt && (
                    <button
                      type="button"
                      className="btn btn-link"
                      onClick={() => markReadMutation.mutate(item.id)}
                    >
                      Отметить прочитанным
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}
