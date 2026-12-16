package com.yigit.ecommerce.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.yigit.ecommerce.dto.ProductDTO;
import com.yigit.ecommerce.dto.QuestionDTO;
import com.yigit.ecommerce.dto.QuestionRequest;
import com.yigit.ecommerce.entity.Category;
import com.yigit.ecommerce.security.AuthenticatedUser;
import com.yigit.ecommerce.service.ProductService;
import com.yigit.ecommerce.service.QuestionService;

import jakarta.validation.Valid;

/**
 * Herkese açık ürün sayfaları + ürün soruları.
 * Controller "ince" tutulur: isteği alır, servise verir, sonucu döner. İş kuralı serviste.
 * GET'ler herkese açık; soru sormak (POST) giriş ister (bkz. SecurityConfig).
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final QuestionService questionService;

    public ProductController(ProductService productService, QuestionService questionService) {
        this.productService = productService;
        this.questionService = questionService;
    }

    // GET /api/products            → tüm ürünler
    // GET /api/products?category=CAMPING → sadece kamp ürünleri
    @GetMapping
    public List<ProductDTO> list(@RequestParam(required = false) Category category) {
        return productService.list(category);
    }

    // GET /api/products/5
    @GetMapping("/{id}")
    public ProductDTO get(@PathVariable Long id) {
        return productService.get(id);
    }

    // GET /api/products/5/questions
    @GetMapping("/{id}/questions")
    public List<QuestionDTO> questions(@PathVariable Long id) {
        return questionService.listForProduct(id);
    }

    // POST /api/products/5/questions   { "questionText": "Su geçirmez mi?" }
    @PostMapping("/{id}/questions")
    @ResponseStatus(HttpStatus.CREATED) // 201: yeni kayıt oluştu
    public QuestionDTO ask(@PathVariable Long id,
                           @Valid @RequestBody QuestionRequest req,
                           @AuthenticationPrincipal AuthenticatedUser me) {
        return questionService.ask(id, me.id(), req.questionText());
    }
}
