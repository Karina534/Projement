# Projemento Frontend

React-приложение для командного таск-трекера. Работает с Java-бэкендом через REST API.

## Возможности

- Регистрация и авторизация (JWT + refresh cookie)
- Список проектов и создание нового проекта (с автоматической канбан-доской)
- Канбан-доска с drag-and-drop сменой статуса
- Создание и редактирование задач (исполнитель, дедлайн, приоритет)
- Комментарии к задачам
- Уведомления (список, счётчик непрочитанных, отметка прочитанным)
- Добавление участников проекта по email

## Локальный запуск

Требования:

- Node.js 20+
- Запущенный Java-бэкенд на `http://localhost:8080`

```bash
cd frontend
npm install
npm run dev
```

Приложение будет доступно на `http://localhost:5173`.

Vite проксирует запросы `/api` и `/auth` на бэкенд, поэтому CORS настраивать не нужно.

## Сборка

```bash
npm run build
npm run preview
```

## Docker

```bash
docker build -t projemento-frontend .
docker run -p 3000:80 projemento-frontend
```

В Docker Compose фронтенд проксирует API через nginx на сервис `backend-java`.

## Структура

```text
src/
  api/           — HTTP-клиент и вызовы API
  components/    — UI-компоненты
  contexts/      — AuthContext
  pages/         — страницы приложения
  styles/        — глобальные стили
  types/         — TypeScript-типы API
```

## API

| Функция | Эндпоинт |
| --- | --- |
| Регистрация | `POST /api/v1/users/registration` |
| Вход | `POST /api/users/login/token` (Basic Auth) |
| Текущий пользователь | `GET /api/v1/users/me` |
| Проекты | `GET/POST /api/v1/projects` |
| Доска | `GET /api/v1/projects/{id}/board` |
| Задачи | `POST/PATCH /api/v1/projects/{id}/tasks` |
| Комментарии | `GET/POST /api/v1/projects/{id}/tasks/{taskId}/comments` |
| Уведомления | `GET /api/v1/notifications` |
