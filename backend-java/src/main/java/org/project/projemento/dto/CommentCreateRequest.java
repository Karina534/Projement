package org.project.projemento.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommentCreateRequest(
        @NotBlank(message = "Содержание комментария обязательно")
        @Size(max = 4000, message = "Содержание комментария должно быть не более {max} символов")
        String content
) {
}
