package com.yigit.ecommerce.security;

import com.yigit.ecommerce.entity.Role;

/**
 * Giriş yapmış kullanıcının, istek boyunca SecurityContext'te tutulan özeti.
 * Controller'larda @AuthenticationPrincipal AuthenticatedUser me ile alınır.
 * (Entity'nin kendisini değil, sade bir record'u tutuyoruz.)
 */
public record AuthenticatedUser(Long id, String firebaseUid, String email, Role role) {
}
