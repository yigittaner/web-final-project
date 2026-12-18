package com.yigit.ecommerce.repository;

import com.yigit.ecommerce.entity.Order;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    // "Siparişlerim" sayfası: kullanıcının siparişleri, en yeni en üstte
    // SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC
    List<Order> findByUserIdOrderByOrderDateDesc(Long userId);

    // Admin paneli: TÜM siparişler, en yeni en üstte.
    // @EntityGraph: müşteri, kalemler ve kalemlerin ürünleri aynı sorguda JOIN ile gelir.
    // Olmasaydı her sipariş için ayrı sorgular atılırdı (N+1 problemi).
    @EntityGraph(attributePaths = {"user", "items", "items.product"})
    List<Order> findAllByOrderByOrderDateDesc();
}
