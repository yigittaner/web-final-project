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
@Table(name = "products")
@Getter @Setter @NoArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 2000)
    private String description;

    private String brand;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;     // Para için BigDecimal (double kuruş hatası yapar)

    @Column(nullable = false)
    private Integer stock;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Category category;

    private String imageUrl;

    /**
     * Renk seçenekleri (ör. ["Blue", "Black"]). Boş liste = renk seçimi yok.
     * Ayrı bir entity değil, basit bir değer listesi: @ElementCollection ile
     * product_colors(product_id, color) tablosunda tutulur.
     * Stok renkler arasında ORTAKTIR (stock alanı tüm renklerin toplamı).
     *
     * EAGER + SUBSELECT: ürün listesi çekilince tüm ürünlerin renkleri TEK ek sorguyla gelir
     * (her ürün için ayrı sorgu atılmaz, yani "N+1" problemi olmaz).
     */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "product_colors", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "color", nullable = false, length = 40)
    @OrderColumn(name = "position") // Renkler eklendiği sırayla gelsin
    @org.hibernate.annotations.Fetch(org.hibernate.annotations.FetchMode.SUBSELECT)
    private List<String> colors = new ArrayList<>();

    /**
     * Numara/beden seçenekleri (ör. ayakkabıda ["40", ..., "45"]). Boş liste = numara seçimi yok.
     * Renklerle aynı yapı: product_sizes(product_id, size) tablosu, stok numaralar arasında ORTAK.
     * Metin olarak tutulur: ileride "S/M/L" ya da "42.5" gibi değerler de eklenebilsin.
     */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "product_sizes", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "size", nullable = false, length = 10)
    @OrderColumn(name = "position") // Küçükten büyüğe, eklendiği sırayla
    @org.hibernate.annotations.Fetch(org.hibernate.annotations.FetchMode.SUBSELECT)
    private List<String> sizes = new ArrayList<>();

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
