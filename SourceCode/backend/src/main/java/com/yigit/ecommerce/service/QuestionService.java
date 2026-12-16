package com.yigit.ecommerce.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.yigit.ecommerce.dto.QuestionDTO;
import com.yigit.ecommerce.entity.ProductQuestion;
import com.yigit.ecommerce.exception.ConflictException;
import com.yigit.ecommerce.exception.NotFoundException;
import com.yigit.ecommerce.repository.ProductQuestionRepository;
import com.yigit.ecommerce.repository.UserRepository;

/** Ürün soru-cevap özelliği: kullanıcı sorar, admin cevaplar. */
@Service
public class QuestionService {

    private final ProductQuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public QuestionService(ProductQuestionRepository questionRepository,
                           UserRepository userRepository,
                           ProductService productService) {
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
        this.productService = productService;
    }

    /** Ürün detay sayfası: o ürünün soruları, en yeni üstte. */
    @Transactional(readOnly = true)
    public List<QuestionDTO> listForProduct(Long productId) {
        productService.findEntity(productId); // Ürün yoksa 404 (boş liste yerine)
        return questionRepository.findByProductIdOrderByCreatedAtDesc(productId)
                .stream().map(DtoMapper::toDto).toList();
    }

    /** Giriş yapmış kullanıcı soru sorar. */
    @Transactional
    public QuestionDTO ask(Long productId, Long userId, String questionText) {
        ProductQuestion q = new ProductQuestion();
        q.setProduct(productService.findEntity(productId));
        // getReferenceById: SELECT atmadan sadece id'li bir "vekil" nesne verir; FK için yeterli
        q.setUser(userRepository.getReferenceById(userId));
        q.setQuestionText(questionText.trim());
        return DtoMapper.toDto(questionRepository.save(q));
    }

    /** Admin "Mesajlar" sekmesi: cevapsız sorular, en eski üstte (önce sorulan önce cevaplansın). */
    @Transactional(readOnly = true)
    public List<QuestionDTO> listUnanswered() {
        return questionRepository.findByAnswerTextIsNullOrderByCreatedAtAsc()
                .stream().map(DtoMapper::toDto).toList();
    }

    /** Admin panelindeki cevapsız soru sayacı (rozet). */
    @Transactional(readOnly = true)
    public long countUnanswered() {
        return questionRepository.countByAnswerTextIsNull();
    }

    /** Admin soruyu cevaplar. Zaten cevaplanmışsa 409 (iki admin aynı anda cevaplamasın). */
    @Transactional
    public QuestionDTO answer(Long questionId, String answerText) {
        ProductQuestion q = questionRepository.findById(questionId)
                .orElseThrow(() -> new NotFoundException("Question not found: " + questionId));
        if (q.getAnswerText() != null) {
            throw new ConflictException("This question has already been answered");
        }
        q.setAnswerText(answerText.trim());
        q.setAnsweredAt(LocalDateTime.now());
        return DtoMapper.toDto(q); // dirty checking: commit'te UPDATE edilir
    }
}
