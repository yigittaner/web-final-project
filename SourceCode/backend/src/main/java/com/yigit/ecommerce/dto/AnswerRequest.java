package com.yigit.ecommerce.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Admin'in "Mesajlar" sekmesinden bir soruya yazdığı cevap. */
public record AnswerRequest(
        @NotBlank(message = "Answer cannot be empty")
        @Size(max = 1000, message = "Answer can be at most 1000 characters")
        String answerText
) {
}
