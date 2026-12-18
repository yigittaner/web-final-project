package com.yigit.ecommerce.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yigit.ecommerce.dto.OrderDTO;
import com.yigit.ecommerce.service.OrderService;

/**
 * Admin paneli → "Orders" sekmesi: müşterilerden gelen bütün siparişler.
 * /api/admin/** altında olduğu için sadece ADMIN girebilir (SecurityConfig'teki kural).
 * Normal kullanıcı sadece kendi siparişlerini görür: GET /api/orders/me
 */
@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // GET /api/admin/orders
    @GetMapping
    public List<OrderDTO> all() {
        return orderService.listAll();
    }
}
