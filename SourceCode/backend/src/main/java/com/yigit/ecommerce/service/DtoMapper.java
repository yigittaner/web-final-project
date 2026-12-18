package com.yigit.ecommerce.service;

import java.math.BigDecimal;
import java.util.List;

import com.yigit.ecommerce.dto.OrderDTO;
import com.yigit.ecommerce.dto.ProductDTO;
import com.yigit.ecommerce.dto.QuestionDTO;
import com.yigit.ecommerce.entity.Order;
import com.yigit.ecommerce.entity.OrderItem;
import com.yigit.ecommerce.entity.Product;
import com.yigit.ecommerce.entity.ProductQuestion;

/**
 * Entity → DTO dönüşümleri tek yerde. Neden entity'yi doğrudan JSON yapmıyoruz?
 *  - Lazy ilişkiler (product.getUser()...) transaction dışında patlar
 *  - firebaseUid gibi iç alanlar dışarı sızmasın
 *  - API'nin şekli DB tablosundan bağımsız değişebilsin
 *
 * Not: Lazy alanlara dokunduğu için @Transactional servis metotlarının İÇİNDEN çağrılmalı.
 */
public final class DtoMapper {

    /** Bu sayı ve altındaki stokta "Son X ürün!" rozeti gösterilir. */
    public static final int LOW_STOCK_THRESHOLD = 3;

    private DtoMapper() {
        // Sadece static metotlar: nesnesi oluşturulmaz
    }

    public static ProductDTO toDto(Product p) {
        boolean lowStock = p.getStock() > 0 && p.getStock() <= LOW_STOCK_THRESHOLD;
        return new ProductDTO(p.getId(), p.getName(), p.getDescription(), p.getBrand(),
                p.getPrice(), p.getStock(), p.getCategory(), p.getImageUrl(),
                List.copyOf(p.getColors()), List.copyOf(p.getSizes()), lowStock);
    }

    public static QuestionDTO toDto(ProductQuestion q) {
        return new QuestionDTO(
                q.getId(),
                q.getProduct().getId(),
                q.getProduct().getName(),
                maskEmail(q.getUser().getEmail()),
                q.getQuestionText(),
                q.getAnswerText(),
                q.getAnswerText() != null,
                q.getCreatedAt(),
                q.getAnsweredAt());
    }

    public static OrderDTO toDto(Order o) {
        var items = o.getItems().stream().map(DtoMapper::toDto).toList();
        return new OrderDTO(o.getId(), o.getOrderDate(), o.getUser().getEmail(), o.getTotalPrice(),
                o.getShippingAddress(), o.getPhone(), items);
    }

    private static OrderDTO.Item toDto(OrderItem i) {
        BigDecimal lineTotal = i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity()));
        return new OrderDTO.Item(i.getProduct().getId(), i.getProduct().getName(),
                i.getProduct().getImageUrl(), i.getColor(), i.getSize(), i.getQuantity(), i.getUnitPrice(), lineTotal);
    }

    /** "yigit@gmail.com" → "yi***@gmail.com": soruyu kimin sorduğu belli olsun ama e-posta açık görünmesin. */
    static String maskEmail(String email) {
        if (email == null) return "User";
        int at = email.indexOf('@');
        if (at <= 0) return "User";
        String visible = email.substring(0, Math.min(2, at));
        return visible + "***" + email.substring(at);
    }
}
