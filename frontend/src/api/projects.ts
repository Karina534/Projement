import { apiFetch } from './client'
import type {
  BoardResponse,
  CommentCreateRequest,
  CommentResponse,
  ProjectCreateRequest,
  ProjectMemberAddRequest,
  ProjectMemberResponse,
  ProjectResponse,
  TaskCreateRequest,
  TaskResponse,
  TaskStatusUpdateRequest,
  TaskUpdateRequest,
} from '../types/api'

export function listProjects(): Promise<ProjectResponse[]> {
  return apiFetch<ProjectResponse[]>('/api/v1/projects')
}

export function getProject(projectId: number): Promise<ProjectResponse> {
  return apiFetch<ProjectResponse>(`/api/v1/projects/${projectId}`)
}

export function createProject(data: ProjectCreateRequest): Promise<ProjectResponse> {
  return apiFetch<ProjectResponse>('/api/v1/projects', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function addProjectMember(
  projectId: number,
  data: ProjectMemberAddRequest,
): Promise<ProjectMemberResponse> {
  return apiFetch<ProjectMemberResponse>(`/api/v1/projects/${projectId}/members`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function getBoard(projectId: number): Promise<BoardResponse> {
  return apiFetch<BoardResponse>(`/api/v1/projects/${projectId}/board`)
}

export function createTask(projectId: number, data: TaskCreateRequest): Promise<TaskResponse> {
  return apiFetch<TaskResponse>(`/api/v1/projects/${projectId}/tasks`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateTask(
  projectId: number,
  taskId: number,
  data: TaskUpdateRequest,
): Promise<TaskResponse> {
  return apiFetch<TaskResponse>(`/api/v1/projects/${projectId}/tasks/${taskId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export function updateTaskStatus(
  projectId: number,
  taskId: number,
  data: TaskStatusUpdateRequest,
): Promise<TaskResponse> {
  return apiFetch<TaskResponse>(`/api/v1/projects/${projectId}/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export function listComments(projectId: number, taskId: number): Promise<CommentResponse[]> {
  return apiFetch<CommentResponse[]>(
    `/api/v1/projects/${projectId}/tasks/${taskId}/comments`,
  )
}

export function addComment(
  projectId: number,
  taskId: number,
  data: CommentCreateRequest,
): Promise<CommentResponse> {
  return apiFetch<CommentResponse>(
    `/api/v1/projects/${projectId}/tasks/${taskId}/comments`,
    {
      method: 'POST',
      body: JSON.stringify(data),
    },
  )
}
