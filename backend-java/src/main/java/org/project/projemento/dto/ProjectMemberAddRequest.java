package org.project.projemento.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ProjectMemberAddRequest(
        @NotBlank(message = "Email обязателен")
        @Email(message = "Неверный формат email")
        String email
) {
}
