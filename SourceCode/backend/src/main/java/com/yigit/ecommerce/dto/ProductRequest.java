package com.yigit.ecommerce.dto;

import java.math.BigDecimal;
import java.util.List;

import com.yigit.ecommerce.entity.Category;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Admin'in yeni ürün eklerken gönderdiği bilgi.
 * Kurallar (annotation'lar) controller'daki @Valid ile kontrol edilir; uymazsa 400 + alan bazlı mesaj.
 */
public record ProductRequest(
        @NotBlank(message = "Product name cannot be empty")
        @Size(max = 255, message = "Product name can be at most 255 characters")
        String name,

        @Size(max = 2000, message = "Description can be at most 2000 characters")
        String description,

        @Size(max = 255)
        String brand,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        @Digits(integer = 8, fraction = 2, message = "Price can have at most 8 digits and 2 decimals")
        BigDecimal price,

        @NotNull(message = "Stock is required")
        @Min(value = 0, message = "Stock cannot be negative")
        Integer stock,

        @NotNull(message = "Category is required")
        Category category,

        @Size(max = 255)
        String imageUrl,

        // İsteğe bağlı renk seçenekleri; gönderilmezse (null) renksiz ürün
        @Size(max = 12, message = "A product can have at most 12 colors")
        List<@NotBlank(message = "Color name cannot be empty")
             @Size(max = 40, message = "Color name can be at most 40 characters") String> colors,

        // İsteğe bağlı numara seçenekleri (ör. ["40", "41", "42"]); gönderilmezse numarasız ürün
        @Size(max = 20, message = "A product can have at most 20 sizes")
        List<@NotBlank(message = "Size cannot be empty")
             @Size(max = 10, message = "Size can be at most 10 characters") String> sizes
) {
}
