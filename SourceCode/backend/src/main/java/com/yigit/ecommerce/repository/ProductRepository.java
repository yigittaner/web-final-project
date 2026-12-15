package com.yigit.ecommerce.repository;

import com.yigit.ecommerce.entity.Category;
import com.yigit.ecommerce.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    // SELECT * FROM products WHERE category = ?
    List<Product> findByCategory(Category category);
}
