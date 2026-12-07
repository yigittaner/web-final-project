package com.yigit.ecommerce.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController              // Bu sınıf HTTP isteklerine cevap verir
@RequestMapping("/api")      // Bu sınıftaki tüm adresler /api ile başlar
public class HelloController {

    @GetMapping("/hello")    // GET http://localhost:8080/api/hello
    public String hello() {
        return "Backend çalışıyor!";
    }
}