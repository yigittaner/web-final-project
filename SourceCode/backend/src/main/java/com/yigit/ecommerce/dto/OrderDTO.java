package com.yigit.ecommerce.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Sipariş: tarih, toplam, teslimat bilgisi ve kalemler. Hem "Siparişlerim" hem admin paneli kullanır.
 * @param customerEmail Siparişi veren kullanıcının e-postası (admin kimin sipariş verdiğini görsün;
 *                      "Siparişlerim"de zaten kullanıcının kendi e-postası)
 */
public record OrderDTO(
        Long id,
        LocalDateTime orderDate,
        String customerEmail,
        BigDecimal totalPrice,
        String shippingAddress,
        String phone,
        List<Item> items
) {
    /**
     * @param unitPrice Satın alma anındaki fiyat (ürünün bugünkü fiyatı değil)
     * @param lineTotal unitPrice × quantity
     */
    public record Item(
            Long productId,
            String productName,
            String imageUrl,
            String color,          // Seçilen renk; renksiz üründe null
            String size,           // Seçilen numara; numarasız üründe null
            Integer quantity,
            BigDecimal unitPrice,
            BigDecimal lineTotal
    ) {
    }
}
