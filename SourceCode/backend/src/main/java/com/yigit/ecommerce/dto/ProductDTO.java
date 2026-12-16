package com.yigit.ecommerce.dto;

import java.math.BigDecimal;

import com.yigit.ecommerce.entity.Category;

/**
 * Ürünün API'de görünen hali.
 * @param lowStock "Son 3 ürün!" rozeti için: stok 1-3 arasındaysa true (kural backend'de, tek yerde)
 */
public record ProductDTO(
        Long id,
        String name,
        String description,
        String brand,
        BigDecimal price,
        Integer stock,
        Category category,
        String imageUrl,
        boolean lowStock
) {
}
