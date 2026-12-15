package com.yigit.ecommerce.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.yigit.ecommerce.entity.ProductQuestion;

public interface ProductQuestionRepository extends JpaRepository<ProductQuestion, Long> {

    // Ürün detay sayfası: bir ürünün tüm soruları, en yeni en üstte
    // SELECT * FROM product_questions WHERE product_id = ? ORDER BY created_at DESC
    List<ProductQuestion> findByProductIdOrderByCreatedAtDesc(Long productId);

    // Admin "Mesajlar" sekmesi: cevapsız sorular, en eski en üstte (önce sorulan önce cevaplansın)
    // SELECT * FROM product_questions WHERE answer_text IS NULL ORDER BY created_at ASC
    List<ProductQuestion> findByAnswerTextIsNullOrderByCreatedAtAsc();

    // Admin panelindeki rozet: cevapsız soru sayısı
    // SELECT COUNT(*) FROM product_questions WHERE answer_text IS NULL
    long countByAnswerTextIsNull();
}
