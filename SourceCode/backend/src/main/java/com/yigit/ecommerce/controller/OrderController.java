package com.yigit.ecommerce.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.yigit.ecommerce.dto.OrderDTO;
import com.yigit.ecommerce.dto.OrderRequest;
import com.yigit.ecommerce.security.AuthenticatedUser;
import com.yigit.ecommerce.service.OrderService;

import jakarta.validation.Valid;

/**
 * Sipariş verme ve "Siparişlerim". İkisi de giriş ister.
 * Kullanıcı id'si istekten değil token'dan gelir: başkası adına sipariş veremez,
 * başkasının siparişlerini göremez.
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // POST /api/orders   { "items": [ { "productId": 1, "quantity": 2 } ] }
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDTO create(@Valid @RequestBody OrderRequest req,
                           @AuthenticationPrincipal AuthenticatedUser me) {
        return orderService.create(me.id(), req);
    }

    // GET /api/orders/me
    @GetMapping("/me")
    public List<OrderDTO> myOrders(@AuthenticationPrincipal AuthenticatedUser me) {
        return orderService.listMine(me.id());
    }
}
