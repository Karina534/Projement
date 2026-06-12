export type Role = 'USER' | 'ADMIN' | 'MANAGER'

export type BoardColumnType =
  | 'BACKLOG'
  | 'TODO'
  | 'IN_PROGRESS'
  | 'REVIEW'
  | 'DONE'

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'

export type NotificationType =
  | 'PROJECT_MEMBER_ADDED'
  | 'TASK_ASSIGNED'
  | 'TASK_UPDATED'
  | 'TASK_STATUS_CHANGED'
  | 'TASK_COMMENT_ADDED'

export interface UserResponse {
  id: number
  username: string
  email: string
  role: Role
  createdAt: string
}

export interface UserRegistrationRequest {
  username: string
  email: string
  password: string
}

export interface TokensResponse {
  accessToken: string
  accessTokenExpiry: string
}

export interface ApiError {
  timestamp: string
  status: number
  error: string
  validationErrors: Record<string, string>
}

export interface ProjectResponse {
  id: number
  name: string
  description: string | null
  owner: UserResponse
  createdAt: string
}

export interface ProjectCreateRequest {
  name: string
  description?: string
}

export interface ProjectMemberAddRequest {
  email: string
}

export interface ProjectMemberResponse {
  id: number
  user: UserResponse
  role: 'OWNER' | 'MEMBER'
}

export interface TaskResponse {
  id: number
  title: string
  description: string | null
  projectId: number
  status: BoardColumnType
  assignee: UserResponse | null
  deadline: string | null
  priority: TaskPriority | null
  createdAt: string
}

export interface TaskCreateRequest {
  title: string
  description?: string
  status?: BoardColumnType
  assigneeId?: number
  deadline?: string
  priority?: TaskPriority
}

export interface TaskUpdateRequest {
  title?: string
  description?: string
  assigneeId?: number | null
  deadline?: string | null
  priority?: TaskPriority | null
}

export interface TaskStatusUpdateRequest {
  status: BoardColumnType
}

export interface BoardColumnResponse {
  id: number
  type: BoardColumnType
  title: string
  position: number
  tasks: TaskResponse[]
}

export interface BoardResponse {
  id: number
  projectId: number
  columns: BoardColumnResponse[]
}

export interface CommentResponse {
  id: number
  taskId: number
  author: UserResponse
  content: string
  createdAt: string
}

export interface CommentCreateRequest {
  content: string
}

export interface NotificationResponse {
  id: number
  type: NotificationType
  title: string
  message: string
  actor: UserResponse | null
  projectId: number | null
  taskId: number | null
  readAt: string | null
  createdAt: string
}

export interface UnreadNotificationsResponse {
  unreadCount: number
}

export const COLUMN_LABELS: Record<BoardColumnType, string> = {
  BACKLOG: 'Бэклог',
  TODO: 'К выполнению',
  IN_PROGRESS: 'В работе',
  REVIEW: 'На проверке',
  DONE: 'Готово',
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  LOW: 'Низкий',
  MEDIUM: 'Средний',
  HIGH: 'Высокий',
}

export const NOTIFICATION_LABELS: Record<NotificationType, string> = {
  PROJECT_MEMBER_ADDED: 'Участник проекта',
  TASK_ASSIGNED: 'Назначение задачи',
  TASK_UPDATED: 'Обновление задачи',
  TASK_STATUS_CHANGED: 'Смена статуса',
  TASK_COMMENT_ADDED: 'Новый комментарий',
}
