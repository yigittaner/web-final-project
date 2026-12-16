package com.yigit.ecommerce.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")       // "order" SQL'de ayrılmış kelime (ORDER BY)
@Getter @Setter @NoArgsConstructor
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private LocalDateTime orderDate;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;

    // Teslimat bilgisi: sipariş anındaki hali saklanır (kullanıcı sonra adres değiştirse de bu sipariş aynı kalır)
    @Column(nullable = false, length = 500)
    private String shippingAddress;

    @Column(nullable = false, length = 20)
    private String phone;

    // Order kaydedilince kalemleri de kaydedilir (cascade);
    // listeden çıkarılan kalem DB'den de silinir (orphanRemoval)
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        orderDate = LocalDateTime.now();
    }

    // İki yönlü ilişkinin iki tarafını birlikte kurar
    public void addItem(OrderItem item) {
        items.add(item);
        item.setOrder(this);
    }
}
