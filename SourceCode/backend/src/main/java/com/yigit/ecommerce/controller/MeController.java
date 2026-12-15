package com.yigit.ecommerce.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yigit.ecommerce.dto.UserDTO;
import com.yigit.ecommerce.security.AuthenticatedUser;

@RestController
@RequestMapping("/api")
public class MeController {

    // GET /api/me → giriş yapan kullanıcının bilgisi ve rolü.
    // Frontend bunu girişten sonra çağırıp admin menüsünü gösterip göstermeyeceğine karar verecek.
    @GetMapping("/me")
    public UserDTO me(@AuthenticationPrincipal AuthenticatedUser me) {
        return new UserDTO(me.id(), me.email(), me.role());
    }
}
