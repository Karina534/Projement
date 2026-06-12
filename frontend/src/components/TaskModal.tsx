import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState, type FormEvent } from 'react'
import {
  addComment,
  addProjectMember,
  createTask,
  getBoard,
  getProject,
  listComments,
  updateTask,
  updateTaskStatus,
} from '../api/projects'
import { ApiRequestError } from '../api/client'
import type {
  BoardColumnType,
  TaskPriority,
  TaskResponse,
  UserResponse,
} from '../types/api'
import { COLUMN_LABELS, PRIORITY_LABELS } from '../types/api'

interface TaskModalProps {
  projectId: number
  task: TaskResponse | null
  defaultStatus?: BoardColumnType
  teamMembers: UserResponse[]
  onClose: () => void
  onCreated?: () => void
}

function formatDateInput(value: string | null): string {
  return value ?? ''
}

export function TaskModal({
  projectId,
  task,
  defaultStatus = 'TODO',
  teamMembers,
  onClose,
  onCreated,
}: TaskModalProps) {
  const isNew = task === null
  const queryClient = useQueryClient()

  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<BoardColumnType>(task?.status ?? defaultStatus)
  const [assigneeId, setAssigneeId] = useState<string>(
    task?.assignee ? String(task.assignee.id) : '',
  )
  const [deadline, setDeadline] = useState(formatDateInput(task?.deadline ?? null))
  const [priority, setPriority] = useState<TaskPriority | ''>(task?.priority ?? '')
  const [comment, setComment] = useState('')
  const [error, setError] = useState<string | null>(null)

  const { data: comments = [] } = useQuery({
    queryKey: ['comments', projectId, task?.id],
    queryFn: () => listComments(projectId, task!.id),
    enabled: !isNew && task !== null,
  })

  const invalidateBoard = () => {
    void queryClient.invalidateQueries({ queryKey: ['board', projectId] })
    void queryClient.invalidateQueries({ queryKey: ['notifications'] })
  }

  const createMutation = useMutation({
    mutationFn: (payload: Parameters<typeof createTask>[1]) => createTask(projectId, payload),
    onSuccess: () => {
      invalidateBoard()
      onCreated?.()
      onClose()
    },
    onError: (err) => {
      setError(err instanceof ApiRequestError ? err.message : 'Не удалось создать задачу')
    },
  })

  const updateMutation = useMutation({
    mutationFn: (payload: Parameters<typeof updateTask>[2]) =>
      updateTask(projectId, task!.id, payload),
    onSuccess: () => {
      invalidateBoard()
      void queryClient.invalidateQueries({ queryKey: ['comments', projectId, task?.id] })
    },
    onError: (err) => {
      setError(err instanceof ApiRequestError ? err.message : 'Не удалось обновить задачу')
    },
  })

  const statusMutation = useMutation({
    mutationFn: (newStatus: BoardColumnType) =>
      updateTaskStatus(projectId, task!.id, { status: newStatus }),
    onSuccess: () => invalidateBoard(),
  })

  const commentMutation = useMutation({
    mutationFn: (content: string) => addComment(projectId, task!.id, { content }),
    onSuccess: () => {
      setComment('')
      void queryClient.invalidateQueries({ queryKey: ['comments', projectId, task?.id] })
      invalidateBoard()
    },
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      assigneeId: assigneeId ? Number(assigneeId) : undefined,
      deadline: deadline || undefined,
      priority: priority || undefined,
    }

    if (isNew) {
      createMutation.mutate({ ...payload, status })
    } else {
      updateMutation.mutate({
        ...payload,
        assigneeId: assigneeId ? Number(assigneeId) : null,
        deadline: deadline || null,
        priority: priority || null,
      })
      if (status !== task!.status) {
        statusMutation.mutate(status)
      }
    }
  }

  const isSaving = createMutation.isPending || updateMutation.isPending

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-wide" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>{isNew ? 'Новая задача' : 'Задача'}</h2>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form task-form">
          <div className="task-form-grid">
            <div className="task-form-main">
              <label>
                Название
                <input
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  maxLength={160}
                />
              </label>

              <label>
                Описание
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={5}
                  maxLength={4000}
                />
              </label>
            </div>

            <div className="task-form-side">
              <label>
                Статус
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value as BoardColumnType)}
                >
                  {Object.entries(COLUMN_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Исполнитель
                <select
                  value={assigneeId}
                  onChange={(event) => setAssigneeId(event.target.value)}
                >
                  <option value="">Не назначен</option>
                  {teamMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.username} ({member.email})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Дедлайн
                <input
                  type="date"
                  value={deadline}
                  onChange={(event) => setDeadline(event.target.value)}
                />
              </label>

              <label>
                Приоритет
                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value as TaskPriority | '')}
                >
                  <option value="">Не указан</option>
                  {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Закрыть
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? 'Сохранение…' : isNew ? 'Создать' : 'Сохранить'}
            </button>
          </div>
        </form>

        {!isNew && (
          <section className="comments-section">
            <h3>Комментарии</h3>
            <ul className="comments-list">
              {comments.map((item) => (
                <li key={item.id} className="comment-item">
                  <div className="comment-header">
                    <strong>{item.author.username}</strong>
                    <time>
                      {new Intl.DateTimeFormat('ru-RU', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      }).format(new Date(item.createdAt))}
                    </time>
                  </div>
                  <p>{item.content}</p>
                </li>
              ))}
              {comments.length === 0 && <p className="muted">Комментариев пока нет</p>}
            </ul>

            <form
              className="comment-form"
              onSubmit={(event) => {
                event.preventDefault()
                if (comment.trim()) {
                  commentMutation.mutate(comment.trim())
                }
              }}
            >
              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Написать комментарий…"
                rows={3}
                maxLength={4000}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!comment.trim() || commentMutation.isPending}
              >
                {commentMutation.isPending ? 'Отправка…' : 'Отправить'}
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  )
}

interface AddMemberFormProps {
  projectId: number
  onAdded: (user: UserResponse) => void
}

export function AddMemberForm({ projectId, onAdded }: AddMemberFormProps) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: (memberEmail: string) => addProjectMember(projectId, { email: memberEmail }),
    onSuccess: (member) => {
      onAdded(member.user)
      setEmail('')
      setError(null)
    },
    onError: (err) => {
      setError(err instanceof ApiRequestError ? err.message : 'Не удалось добавить участника')
    },
  })

  return (
    <form
      className="add-member-form"
      onSubmit={(event) => {
        event.preventDefault()
        mutation.mutate(email.trim())
      }}
    >
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Email участника"
        required
      />
      <button type="submit" className="btn btn-secondary" disabled={mutation.isPending}>
        Добавить
      </button>
      {error && <span className="field-error">{error}</span>}
    </form>
  )
}

export function collectTeamMembers(
  owner: UserResponse,
  boardTasks: TaskResponse[],
  extra: UserResponse[],
): UserResponse[] {
  const map = new Map<number, UserResponse>()
  map.set(owner.id, owner)
  for (const user of extra) {
    map.set(user.id, user)
  }
  for (const task of boardTasks) {
    if (task.assignee) {
      map.set(task.assignee.id, task.assignee)
    }
  }
  return Array.from(map.values())
}

export function useBoardTasks(projectId: number) {
  const { data: board } = useQuery({
    queryKey: ['board', projectId],
    queryFn: () => getBoard(projectId),
  })

  const allTasks = useMemo(
    () => board?.columns.flatMap((column) => column.tasks) ?? [],
    [board],
  )

  return { board, allTasks }
}

export function useProjectDetails(projectId: number) {
  return useQuery({
    queryKey: ['project', projectId],
    queryFn: () => getProject(projectId),
  })
}
