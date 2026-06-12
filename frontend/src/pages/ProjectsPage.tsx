import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { createProject, listProjects } from '../api/projects'
import { ApiRequestError } from '../api/client'

function CreateProjectModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['projects'] })
      onClose()
    },
    onError: (err) => {
      if (err instanceof ApiRequestError) {
        setError(err.message)
      } else {
        setError('Не удалось создать проект')
      }
    },
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    mutation.mutate({
      name: name.trim(),
      description: description.trim() || undefined,
    })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>Новый проект</h2>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form">
          <label>
            Название
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={120}
              autoFocus
            />
          </label>

          <label>
            Описание
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              maxLength={2000}
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? 'Создание…' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function ProjectsPage() {
  const [showCreate, setShowCreate] = useState(false)

  const { data: projects = [], isLoading, error } = useQuery({
    queryKey: ['projects'],
    queryFn: listProjects,
  })

  return (
    <div className="projects-page">
      <div className="page-header">
        <div>
          <h1>Мои проекты</h1>
          <p className="muted">Управляйте задачами команды на канбан-досках</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
          + Новый проект
        </button>
      </div>

      {isLoading && (
        <div className="page-center">
          <div className="spinner" />
        </div>
      )}

      {error && <p className="form-error">Не удалось загрузить проекты</p>}

      {!isLoading && projects.length === 0 && (
        <div className="empty-state">
          <h2>Проектов пока нет</h2>
          <p className="muted">Создайте первый проект — для него автоматически появится канбан-доска</p>
          <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
            Создать проект
          </button>
        </div>
      )}

      <div className="projects-grid">
        {projects.map((project) => (
          <Link key={project.id} to={`/projects/${project.id}/board`} className="project-card">
            <h3>{project.name}</h3>
            {project.description && <p>{project.description}</p>}
            <div className="project-card-meta">
              <span>Владелец: {project.owner.username}</span>
              <span>
                {new Intl.DateTimeFormat('ru-RU').format(new Date(project.createdAt))}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
