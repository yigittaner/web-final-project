package com.yigit.ecommerce.exception;

/** İstenen kayıt yok → 404. Örnek: olmayan ürün id'si. */
public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) {
        super(message);
    }
}
