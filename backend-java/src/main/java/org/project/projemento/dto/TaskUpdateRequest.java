package org.project.projemento.dto;

import jakarta.validation.constraints.Size;
import org.project.projemento.domain.enums.TaskPriority;

import java.time.LocalDate;

public record TaskUpdateRequest(
        @Size(max = 160, message = "Название задачи должно быть не более {max} символов")
        String title,

        @Size(max = 4000, message = "Описание задачи должно быть не более {max} символов")
        String description,

        Long assigneeId,
        LocalDate deadline,
        TaskPriority priority
) {
}
