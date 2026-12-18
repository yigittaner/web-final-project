package com.yigit.ecommerce.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Sepetten sipariş oluşturma isteği. Frontend SADECE ürün id'si ve adet gönderir;
 * fiyatı backend DB'den okur (kullanıcı tarayıcıda fiyatı değiştirse bile işe yaramaz).
 */
public record OrderRequest(
        @NotEmpty(message = "Cart cannot be empty")
        @Valid   // Listenin içindeki her Item'ın kurallarını da kontrol et
        List<Item> items,

        @NotBlank(message = "Shipping address is required")
        @Size(min = 10, max = 500, message = "Shipping address must be between 10 and 500 characters")
        String shippingAddress,

        // Rakam, boşluk, +, -, parantez; 10-20 karakter (ör. "+90 555 123 45 67")
        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[0-9+()\\-\\s]{10,20}$", message = "Enter a valid phone number")
        String phone
) {
    public record Item(
            @NotNull(message = "Product id is required")
            Long productId,

            @NotNull(message = "Quantity is required")
            @Min(value = 1, message = "Quantity must be at least 1")
            Integer quantity,

            // Renk seçenekli üründe zorunlu, renksiz üründe null olmalı (kontrol OrderService'te,
            // çünkü kural ürüne bağlı ve DB'ye bakmadan bilinemez)
            @Size(max = 40)
            String color,

            // Numara için de aynı kural: numaralı üründe zorunlu, numarasız üründe null
            @Size(max = 10)
            String size
    ) {
    }
}
