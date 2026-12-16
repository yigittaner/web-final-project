package com.yigit.ecommerce.exception;

/** İstek geçerli ama sistemin mevcut durumuyla çelişiyor → 409. Örnek: yetersiz stok. */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
