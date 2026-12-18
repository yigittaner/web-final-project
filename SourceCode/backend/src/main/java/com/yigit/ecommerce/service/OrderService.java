package com.yigit.ecommerce.service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.yigit.ecommerce.dto.OrderDTO;
import com.yigit.ecommerce.dto.OrderRequest;
import com.yigit.ecommerce.entity.Order;
import com.yigit.ecommerce.entity.OrderItem;
import com.yigit.ecommerce.entity.Product;
import com.yigit.ecommerce.exception.BadRequestException;
import com.yigit.ecommerce.exception.ConflictException;
import com.yigit.ecommerce.repository.OrderRepository;
import com.yigit.ecommerce.repository.UserRepository;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public OrderService(OrderRepository orderRepository,
                        UserRepository userRepository,
                        ProductService productService) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.productService = productService;
    }

    /**
     * Sepetten sipariş oluşturur. Hepsi TEK transaction:
     * bir üründe stok yetmezse exception fırlar ve o ana kadar düşülen stoklar dahil
     * her şey geri alınır (rollback). Yarım sipariş oluşmaz.
     */
    @Transactional
    public OrderDTO create(Long userId, OrderRequest req) {
        Order order = new Order();
        order.setUser(userRepository.getReferenceById(userId));
        order.setShippingAddress(req.shippingAddress().trim());
        order.setPhone(req.phone().trim());

        BigDecimal total = BigDecimal.ZERO;
        Set<String> seenLines = new HashSet<>();               // "ürünId|renk|numara": aynı satır iki kez gelmesin
        Map<Long, Product> products = new LinkedHashMap<>();   // Her ürün DB'den bir kez okunsun
        Map<Long, Integer> requested = new HashMap<>();        // Ürün başına TOPLAM adet (tüm renkler)

        // 1) Satırları kontrol et ve sipariş kalemlerini oluştur
        for (OrderRequest.Item line : req.items()) {
            Product product = products.computeIfAbsent(line.productId(), productService::findEntity); // yoksa 404
            String color = resolveOption(product, product.getColors(), line.color(), "color");
            String size = resolveOption(product, product.getSizes(), line.size(), "size");

            if (!seenLines.add(product.getId() + "|" + color + "|" + size)) {
                throw new BadRequestException("Duplicate item in cart: " + product.getName()
                        + (color != null ? " (" + color + ")" : "")
                        + (size != null ? " (size " + size + ")" : ""));
            }
            int qty = line.quantity();
            requested.merge(product.getId(), qty, Integer::sum);

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setColor(color);
            item.setSize(size);
            item.setQuantity(qty);
            item.setUnitPrice(product.getPrice()); // Fiyat DB'den: istemciden gelen fiyata güvenmiyoruz
            order.addItem(item);                   // İki yönlü ilişkiyi birlikte kurar

            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(qty)));
        }

        // 2) Stok renkler/numaralar arasında ortak: 2 mavi + 1 siyah eldiven = o üründen 3 adet düşülür
        for (Product product : products.values()) {
            int qty = requested.get(product.getId());
            if (product.getStock() < qty) {
                throw new ConflictException("Insufficient stock for " + product.getName()
                        + " (available: " + product.getStock() + ", requested: " + qty + ")");
            }
            product.setStock(product.getStock() - qty); // dirty checking ile UPDATE edilir
        }

        order.setTotalPrice(total);
        // cascade = ALL sayesinde order kaydedilince order_items da kaydedilir
        return DtoMapper.toDto(orderRepository.save(order));
    }

    /**
     * İstekteki seçeneği (renk ya da numara) ürünün seçeneklerine göre doğrular ve DB'deki yazılışıyla döndürür.
     * Renk ve numara için aynı kural geçerli olduğundan tek metot:
     *  - Ürünün bu seçeneği yoksa: değer gönderilmemeli → null
     *  - Ürünün bu seçeneği varsa: değer zorunlu ve listede olmalı ("blue" → "Blue")
     *
     * @param label hata mesajında geçen ad: "color" ya da "size"
     */
    private static String resolveOption(Product product, List<String> options, String requested, String label) {
        boolean given = requested != null && !requested.isBlank();
        if (options.isEmpty()) {
            if (given) {
                throw new BadRequestException(product.getName() + " has no " + label + " options");
            }
            return null;
        }
        if (!given) {
            throw new BadRequestException("Choose a " + label + " for " + product.getName());
        }
        return options.stream()
                .filter(o -> o.equalsIgnoreCase(requested.trim()))
                .findFirst()
                .orElseThrow(() -> new BadRequestException("The " + label + " '" + requested.trim()
                        + "' is not available for " + product.getName()));
    }

    /** Admin paneli → "Orders" sekmesi: bütün kullanıcıların siparişleri, en yeni üstte. */
    @Transactional(readOnly = true)
    public List<OrderDTO> listAll() {
        return orderRepository.findAllByOrderByOrderDateDesc()
                .stream().map(DtoMapper::toDto).toList();
    }

    /** "Siparişlerim" sayfası: kullanıcının siparişleri, en yeni üstte. */
    @Transactional(readOnly = true)
    public List<OrderDTO> listMine(Long userId) {
        return orderRepository.findByUserIdOrderByOrderDateDesc(userId)
                .stream().map(DtoMapper::toDto).toList();
    }
}
