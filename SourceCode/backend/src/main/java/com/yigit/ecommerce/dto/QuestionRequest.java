package com.yigit.ecommerce.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Kullanıcının ürün detay sayfasından gönderdiği soru. */
public record QuestionRequest(
        @NotBlank(message = "Question cannot be empty")
        @Size(max = 1000, message = "Question can be at most 1000 characters")
        String questionText
) {
}
