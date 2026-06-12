import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getBoard, updateTaskStatus } from '../api/projects'
import { KanbanColumn } from '../components/KanbanBoard'
import {
  AddMemberForm,
  TaskModal,
  collectTeamMembers,
  useProjectDetails,
} from '../components/TaskModal'
import type { BoardColumnType, TaskResponse, UserResponse } from '../types/api'

export function BoardPage() {
  const { projectId: projectIdParam } = useParams()
  const projectId = Number(projectIdParam)
  const queryClient = useQueryClient()

  const [selectedTask, setSelectedTask] = useState<TaskResponse | null>(null)
  const [createInColumn, setCreateInColumn] = useState<BoardColumnType | null>(null)
  const [extraMembers, setExtraMembers] = useState<UserResponse[]>([])

  const { data: project, isLoading: projectLoading, error: projectError } =
    useProjectDetails(projectId)

  const { data: board, isLoading: boardLoading, error: boardError } = useQuery({
    queryKey: ['board', projectId],
    queryFn: () => getBoard(projectId),
    enabled: Number.isFinite(projectId),
  })

  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: number; status: BoardColumnType }) =>
      updateTaskStatus(projectId, taskId, { status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['board', projectId] })
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const allTasks = useMemo(
    () => board?.columns.flatMap((column) => column.tasks) ?? [],
    [board],
  )

  const teamMembers = useMemo(() => {
    if (!project) return extraMembers
    return collectTeamMembers(project.owner, allTasks, extraMembers)
  }, [project, allTasks, extraMembers])

  if (!Number.isFinite(projectId)) {
    return <p className="form-error">Некорректный проект</p>
  }

  if (projectLoading || boardLoading) {
    return (
      <div className="page-center">
        <div className="spinner" />
      </div>
    )
  }

  if (projectError || boardError || !project || !board) {
    return (
      <div className="empty-state">
        <h2>Проект не найден</h2>
        <p className="muted">У вас нет доступа к этому проекту или он был удалён</p>
        <Link to="/projects" className="btn btn-primary">
          К списку проектов
        </Link>
      </div>
    )
  }

  return (
    <div className="board-page">
      <div className="page-header">
        <div>
          <Link to="/projects" className="breadcrumb">
            ← Проекты
          </Link>
          <h1>{project.name}</h1>
          {project.description && <p className="muted">{project.description}</p>}
        </div>
        <div className="board-actions">
          <AddMemberForm
            projectId={projectId}
            onAdded={(user) =>
              setExtraMembers((current) =>
                current.some((member) => member.id === user.id)
                  ? current
                  : [...current, user],
              )
            }
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setSelectedTask(null)
              setCreateInColumn('TODO')
            }}
          >
            + Новая задача
          </button>
        </div>
      </div>

      <div className="kanban-board">
        {board.columns
          .slice()
          .sort((a, b) => a.position - b.position)
          .map((column) => (
            <KanbanColumn
              key={column.id}
              type={column.type}
              title={column.title}
              tasks={column.tasks}
              onTaskClick={setSelectedTask}
              onDragStart={() => undefined}
              onDrop={(taskId, status) => {
                const task = allTasks.find((item) => item.id === taskId)
                if (task && task.status !== status) {
                  statusMutation.mutate({ taskId, status })
                }
              }}
            />
          ))}
      </div>

      {(selectedTask !== null || createInColumn !== null) && (
        <TaskModal
          projectId={projectId}
          task={selectedTask}
          defaultStatus={createInColumn ?? 'TODO'}
          teamMembers={teamMembers}
          onClose={() => {
            setSelectedTask(null)
            setCreateInColumn(null)
          }}
        />
      )}
    </div>
  )
}
