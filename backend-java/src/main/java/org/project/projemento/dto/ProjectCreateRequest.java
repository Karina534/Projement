package org.project.projemento.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProjectCreateRequest(
        @NotBlank(message = "Название проекта обязательно")
        @Size(max = 120, message = "Название проекта должно быть не более {max} символов")
        String name,

        @Size(max = 2000, message = "Описание проекта должно быть не более {max} символов")
        String description
) {
}
