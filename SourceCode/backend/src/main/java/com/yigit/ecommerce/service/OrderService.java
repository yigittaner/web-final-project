package com.yigit.ecommerce.service;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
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
        Set<Long> seen = new HashSet<>();

        for (OrderRequest.Item line : req.items()) {
            if (!seen.add(line.productId())) {
                throw new BadRequestException("Duplicate product in cart: " + line.productId());
            }

            Product product = productService.findEntity(line.productId()); // yoksa 404
            int qty = line.quantity();

            if (product.getStock() < qty) {
                throw new ConflictException("Insufficient stock for " + product.getName()
                        + " (available: " + product.getStock() + ", requested: " + qty + ")");
            }
            product.setStock(product.getStock() - qty); // dirty checking ile UPDATE edilir

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setQuantity(qty);
            item.setUnitPrice(product.getPrice()); // Fiyat DB'den: istemciden gelen fiyata güvenmiyoruz
            order.addItem(item);                   // İki yönlü ilişkiyi birlikte kurar

            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(qty)));
        }

        order.setTotalPrice(total);
        // cascade = ALL sayesinde order kaydedilince order_items da kaydedilir
        return DtoMapper.toDto(orderRepository.save(order));
    }

    /** "Siparişlerim" sayfası: kullanıcının siparişleri, en yeni üstte. */
    @Transactional(readOnly = true)
    public List<OrderDTO> listMine(Long userId) {
        return orderRepository.findByUserIdOrderByOrderDateDesc(userId)
                .stream().map(DtoMapper::toDto).toList();
    }
}
