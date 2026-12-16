package com.yigit.ecommerce.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.yigit.ecommerce.dto.ProductDTO;
import com.yigit.ecommerce.dto.ProductRequest;
import com.yigit.ecommerce.dto.StockUpdateRequest;
import com.yigit.ecommerce.service.ProductService;

import jakarta.validation.Valid;

/**
 * Admin paneli → "Ürün Ekle" ve "Stok Güncelle" sekmeleri.
 * /api/admin/** adreslerine sadece ADMIN rolü girebilir (SecurityConfig'teki kural);
 * bu yüzden burada ayrıca rol kontrolü yazmıyoruz.
 */
@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    private final ProductService productService;

    public AdminProductController(ProductService productService) {
        this.productService = productService;
    }

    // POST /api/admin/products   { "name": "...", "price": 499.90, "stock": 10, "category": "CAMPING", ... }
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDTO create(@Valid @RequestBody ProductRequest req) {
        return productService.create(req);
    }

    // PATCH /api/admin/products/5/stock   { "stock": 25 }
    // PATCH: kaynağın tamamını değil sadece bir alanını değiştiriyoruz
    @PatchMapping("/{id}/stock")
    public ProductDTO updateStock(@PathVariable Long id, @Valid @RequestBody StockUpdateRequest req) {
        return productService.updateStock(id, req.stock());
    }
}
