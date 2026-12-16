package com.yigit.ecommerce.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Admin panelindeki "Stok Güncelle" sekmesi: ürünün yeni stok adedi. */
public record StockUpdateRequest(
        @NotNull(message = "Stock is required")
        @Min(value = 0, message = "Stock cannot be negative")
        Integer stock
) {
}
