package com.yigit.ecommerce.repository;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import com.yigit.ecommerce.entity.Category;
import com.yigit.ecommerce.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {
    // Kategori filtresi: SELECT * FROM products WHERE category = ? ORDER BY <sort>
    // Sort parametresi sıralamayı çağıran tarafın seçmesine izin verir (ör. en yeni önce)
    List<Product> findByCategory(Category category, Sort sort);
}
