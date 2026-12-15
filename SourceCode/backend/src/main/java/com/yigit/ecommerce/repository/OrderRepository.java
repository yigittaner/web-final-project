package com.yigit.ecommerce.repository;

import com.yigit.ecommerce.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    // "Siparişlerim" sayfası: kullanıcının siparişleri, en yeni en üstte
    // SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC
    List<Order> findByUserIdOrderByOrderDateDesc(Long userId);
}
