package com.yigit.ecommerce.dto;

import java.time.LocalDateTime;

/**
 * Ürün sorusunun API'de görünen hali.
 * @param askedBy Soran kişinin maskelenmiş e-postası (ör. "yi***@gmail.com") — gizlilik için
 * @param answered answerText dolu mu? Frontend'de "Cevap bekleniyor" etiketi için
 */
public record QuestionDTO(
        Long id,
        Long productId,
        String productName,
        String askedBy,
        String questionText,
        String answerText,
        boolean answered,
        LocalDateTime createdAt,
        LocalDateTime answeredAt
) {
}
