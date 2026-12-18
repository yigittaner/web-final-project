package com.yigit.ecommerce.dto;

import java.math.BigDecimal;
import java.util.List;

import com.yigit.ecommerce.entity.Category;

/**
 * Ürünün API'de görünen hali.
 * @param colors   Renk seçenekleri; boş liste = renk seçimi yok
 * @param sizes    Numara seçenekleri (ör. ayakkabı 40-45); boş liste = numara seçimi yok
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
        List<String> colors,
        List<String> sizes,
        boolean lowStock
) {
}
