package org.project.projemento.service;

import org.project.projemento.domain.entity.Notification;
import org.project.projemento.domain.entity.Project;
import org.project.projemento.domain.entity.Task;
import org.project.projemento.domain.entity.User;
import org.project.projemento.domain.enums.BoardColumnType;
import org.project.projemento.domain.enums.NotificationType;
import org.project.projemento.dto.NotificationResponse;
import org.project.projemento.dto.UnreadNotificationsResponse;
import org.project.projemento.dto.UserResponse;
import org.project.projemento.repository.NotificationRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
public class NotificationService {
    private static final int MAX_PAGE_SIZE = 100;

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> listNotifications(String userEmail, boolean unreadOnly, int page, int size) {
        if (page < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Номер страницы не может быть отрицательным");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Размер должен быть от 1 до " + MAX_PAGE_SIZE);
        }
        PageRequest pageRequest = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"))
        );
        List<Notification> notifications = unreadOnly
                ? notificationRepository.findByRecipientEmailAndReadAtIsNull(userEmail, pageRequest)
                : notificationRepository.findByRecipientEmail(userEmail, pageRequest);

        return notifications.stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public UnreadNotificationsResponse getUnreadCount(String userEmail) {
        return new UnreadNotificationsResponse(
                notificationRepository.countByRecipientEmailAndReadAtIsNull(userEmail)
        );
    }

    @Transactional
    public NotificationResponse markRead(Long notificationId, String userEmail) {
        Notification notification = notificationRepository.findByIdAndRecipientEmail(notificationId, userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Уведомление не найдено"));
        notification.markRead();
        return toResponse(notification);
    }

    @Transactional
    public void markAllRead(String userEmail) {
        notificationRepository.markAllReadByRecipientEmail(userEmail, Instant.now());
    }

    @Transactional
    public void notifyProjectMemberAdded(User recipient, User actor, Project project) {
        createNotification(
                recipient,
                actor,
                project,
                null,
                NotificationType.PROJECT_MEMBER_ADDED,
                "Вас добавили в проект",
                actor.getUsername() + " добавил вас в проект \"" + project.getName() + "\""
        );
    }

    @Transactional
    public void notifyTaskAssigned(User recipient, User actor, Task task) {
        createNotification(
                recipient,
                actor,
                task.getProject(),
                task,
                NotificationType.TASK_ASSIGNED,
                "Вам назначена задача",
                actor.getUsername() + " назначил вам задачу \"" + task.getTitle() + "\""
        );
    }

    @Transactional
    public void notifyTaskUpdated(User recipient, User actor, Task task, List<String> updatedFields) {
        if (updatedFields.isEmpty()) {
            return;
        }
        createNotification(
                recipient,
                actor,
                task.getProject(),
                task,
                NotificationType.TASK_UPDATED,
                "Задача обновлена",
                actor.getUsername() + " обновил " + String.join(", ", updatedFields)
                        + " в задаче \"" + task.getTitle() + "\""
        );
    }

    @Transactional
    public void notifyTaskStatusChanged(User recipient, User actor, Task task,
                                        BoardColumnType oldStatus, BoardColumnType newStatus) {
        if (oldStatus == newStatus) {
            return;
        }
        createNotification(
                recipient,
                actor,
                task.getProject(),
                task,
                NotificationType.TASK_STATUS_CHANGED,
                "Статус задачи изменён",
                actor.getUsername() + " переместил задачу \"" + task.getTitle() + "\" из \""
                        + oldStatus.getTitle() + "\" в \"" + newStatus.getTitle() + "\""
        );
    }

    @Transactional
    public void notifyTaskCommentAdded(Task task, User actor) {
        User assignee = task.getAssignee();
        User projectOwner = task.getProject().getOwner();

        createTaskCommentNotification(assignee, actor, task);
        if (!sameUser(assignee, projectOwner)) {
            createTaskCommentNotification(projectOwner, actor, task);
        }
    }

    private void createTaskCommentNotification(User recipient, User actor, Task task) {
        createNotification(
                recipient,
                actor,
                task.getProject(),
                task,
                NotificationType.TASK_COMMENT_ADDED,
                "Новый комментарий",
                actor.getUsername() + " прокомментировал задачу \"" + task.getTitle() + "\""
        );
    }

    private boolean sameUser(User first, User second) {
        if (first == null || second == null) {
            return first == second;
        }
        return first.getId().equals(second.getId());
    }

    private void createNotification(User recipient, User actor, Project project, Task task,
                                    NotificationType type, String title, String message) {
        if (recipient == null || actor == null || recipient.getId().equals(actor.getId())) {
            return;
        }
        notificationRepository.save(new Notification(recipient, actor, project, task, type, title, message));
    }

    private NotificationResponse toResponse(Notification notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getActor() == null ? null : toUserResponse(notification.getActor()),
                notification.getProject() == null ? null : notification.getProject().getId(),
                notification.getTask() == null ? null : notification.getTask().getId(),
                notification.getReadAt(),
                notification.getCreatedAt()
        );
    }

    private UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
        );
    }
}
