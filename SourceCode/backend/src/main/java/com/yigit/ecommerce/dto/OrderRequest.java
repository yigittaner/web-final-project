package com.yigit.ecommerce.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

/**
 * Sepetten sipariş oluşturma isteği. Frontend SADECE ürün id'si ve adet gönderir;
 * fiyatı backend DB'den okur (kullanıcı tarayıcıda fiyatı değiştirse bile işe yaramaz).
 */
public record OrderRequest(
        @NotEmpty(message = "Cart cannot be empty")
        @Valid   // Listenin içindeki her Item'ın kurallarını da kontrol et
        List<Item> items
) {
    public record Item(
            @NotNull(message = "Product id is required")
            Long productId,

            @NotNull(message = "Quantity is required")
            @Min(value = 1, message = "Quantity must be at least 1")
            Integer quantity
    ) {
    }
}
