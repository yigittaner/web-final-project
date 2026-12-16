package com.yigit.ecommerce.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yigit.ecommerce.dto.AnswerRequest;
import com.yigit.ecommerce.dto.QuestionDTO;
import com.yigit.ecommerce.service.QuestionService;

import jakarta.validation.Valid;

/** Admin paneli → "Mesajlar" sekmesi: cevapsız sorular, sayaç ve cevaplama. Sadece ADMIN. */
@RestController
@RequestMapping("/api/admin/questions")
public class AdminQuestionController {

    private final QuestionService questionService;

    public AdminQuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    // GET /api/admin/questions/unanswered
    @GetMapping("/unanswered")
    public List<QuestionDTO> unanswered() {
        return questionService.listUnanswered();
    }

    // GET /api/admin/questions/unanswered/count   → { "count": 3 }  (sekmedeki rozet için)
    @GetMapping("/unanswered/count")
    public Map<String, Long> unansweredCount() {
        return Map.of("count", questionService.countUnanswered());
    }

    // PUT /api/admin/questions/7/answer   { "answerText": "Evet, su geçirmez." }
    @PutMapping("/{id}/answer")
    public QuestionDTO answer(@PathVariable Long id, @Valid @RequestBody AnswerRequest req) {
        return questionService.answer(id, req.answerText());
    }
}
