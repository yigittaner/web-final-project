package com.yigit.ecommerce.exception;

/** İstek kurallara uymuyor → 400. Örnek: boş sepetle sipariş, aynı ürün iki kez. */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) {
        super(message);
    }
}
