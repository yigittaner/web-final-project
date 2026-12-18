package com.yigit.ecommerce.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.yigit.ecommerce.dto.ProductDTO;
import com.yigit.ecommerce.dto.ProductRequest;
import com.yigit.ecommerce.entity.Category;
import com.yigit.ecommerce.entity.Product;
import com.yigit.ecommerce.exception.NotFoundException;
import com.yigit.ecommerce.repository.ProductRepository;

@Service
public class ProductService {

    // Ürün listesi: en yeni eklenen en üstte
    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "createdAt");

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    /** Ürün listesi. category null ise hepsi, değilse sadece o kategori (kategori filtresi). */
    @Transactional(readOnly = true)
    public List<ProductDTO> list(Category category) {
        List<Product> products = (category == null)
                ? productRepository.findAll(NEWEST_FIRST)
                : productRepository.findByCategory(category, NEWEST_FIRST);
        return products.stream().map(DtoMapper::toDto).toList();
    }

    @Transactional(readOnly = true)
    public ProductDTO get(Long id) {
        return DtoMapper.toDto(findEntity(id));
    }

    /** Admin: yeni ürün ekle. */
    @Transactional
    public ProductDTO create(ProductRequest req) {
        Product p = new Product();
        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setBrand(req.brand());
        p.setPrice(req.price());
        p.setStock(req.stock());
        p.setCategory(req.category());
        p.setImageUrl(req.imageUrl());
        addDistinct(req.colors(), p.getColors());
        addDistinct(req.sizes(), p.getSizes());
        return DtoMapper.toDto(productRepository.save(p));
    }

    /**
     * Seçenekleri (renk/numara) hedef listeye ekler: baştaki/sondaki boşlukları atar,
     * aynı değeri iki kez eklemez ("Blue" ve "blue " tek renk sayılır). source null ise hiçbir şey yapmaz.
     */
    private static void addDistinct(List<String> source, List<String> target) {
        if (source == null) return;
        source.stream().map(String::trim).filter(v -> !v.isEmpty())
                .filter(v -> target.stream().noneMatch(v::equalsIgnoreCase))
                .forEach(target::add);
    }

    /** Admin: stok güncelle. */
    @Transactional
    public ProductDTO updateStock(Long id, int newStock) {
        Product p = findEntity(id);
        p.setStock(newStock);
        // save() çağırmaya gerek yok: transaction içinde değişen entity'yi
        // Hibernate commit anında kendisi UPDATE eder ("dirty checking")
        return DtoMapper.toDto(p);
    }

    /** Diğer servisler (soru, sipariş) de ürünü bulurken bunu kullanır: yoksa 404. */
    Product findEntity(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Product not found: " + id));
    }
}
