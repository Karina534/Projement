package org.project.projemento.dto;

import org.project.projemento.domain.enums.NotificationType;

import java.time.Instant;

public record NotificationResponse(
        Long id,
        NotificationType type,
        String title,
        String message,
        UserResponse actor,
        Long projectId,
        Long taskId,
        Instant readAt,
        Instant createdAt
) {
}
