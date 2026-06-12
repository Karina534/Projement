import type { BoardColumnType, TaskResponse } from '../types/api'
import { PRIORITY_LABELS } from '../types/api'

interface TaskCardProps {
  task: TaskResponse
  onClick: () => void
  onDragStart: () => void
}

function formatDeadline(deadline: string | null): string | null {
  if (!deadline) return null
  return new Intl.DateTimeFormat('ru-RU').format(new Date(deadline))
}

export function TaskCard({ task, onClick, onDragStart }: TaskCardProps) {
  const deadline = formatDeadline(task.deadline)
  const isOverdue =
    task.deadline &&
    task.status !== 'DONE' &&
    new Date(task.deadline) < new Date(new Date().toDateString())

  return (
    <article
      className={`task-card priority-${(task.priority ?? 'medium').toLowerCase()}`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('text/task-id', String(task.id))
        event.dataTransfer.effectAllowed = 'move'
        onDragStart()
      }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onClick()
        }
      }}
    >
      <h4>{task.title}</h4>
      {task.description && <p className="task-card-description">{task.description}</p>}

      <div className="task-card-footer">
        {task.priority && (
          <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
            {PRIORITY_LABELS[task.priority]}
          </span>
        )}
        {deadline && (
          <span className={`deadline-badge ${isOverdue ? 'overdue' : ''}`}>{deadline}</span>
        )}
        {task.assignee && (
          <span className="assignee-badge" title={task.assignee.email}>
            {task.assignee.username}
          </span>
        )}
      </div>
    </article>
  )
}

interface KanbanColumnProps {
  type: BoardColumnType
  title: string
  tasks: TaskResponse[]
  onTaskClick: (task: TaskResponse) => void
  onDrop: (taskId: number, status: BoardColumnType) => void
  onDragStart: () => void
}

export function KanbanColumn({
  type,
  title,
  tasks,
  onTaskClick,
  onDrop,
  onDragStart,
}: KanbanColumnProps) {
  return (
    <section
      className="kanban-column"
      onDragOver={(event) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
      }}
      onDrop={(event) => {
        event.preventDefault()
        const taskId = Number(event.dataTransfer.getData('text/task-id'))
        if (taskId) {
          onDrop(taskId, type)
        }
      }}
    >
      <header className="kanban-column-header">
        <h3>{title}</h3>
        <span className="task-count">{tasks.length}</span>
      </header>

      <div className="kanban-column-body">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onClick={() => onTaskClick(task)}
            onDragStart={onDragStart}
          />
        ))}
      </div>
    </section>
  )
}
