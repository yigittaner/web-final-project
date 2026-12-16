package com.yigit.ecommerce.exception;

import java.time.LocalDateTime;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * Bütün hatalarda dönen standart JSON gövdesi. Frontend sadece "message" alanını gösterir.
 * Örnek: { "status": 404, "error": "Not Found", "message": "Ürün bulunamadı: 7", ... }
 *
 * @param fieldErrors Sadece doğrulama hatalarında dolu: { "price": "Fiyat 0'dan büyük olmalı" }
 */
@JsonInclude(JsonInclude.Include.NON_NULL) // fieldErrors boşsa JSON'a hiç yazılmasın
public record ApiError(
        LocalDateTime timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> fieldErrors
) {
    public static ApiError of(int status, String error, String message, String path) {
        return new ApiError(LocalDateTime.now(), status, error, message, path, null);
    }
}
