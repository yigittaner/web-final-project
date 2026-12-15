package com.yigit.ecommerce.security;

import java.io.IOException;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import com.yigit.ecommerce.entity.Role;
import com.yigit.ecommerce.entity.User;
import com.yigit.ecommerce.service.UserService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Her istekte çalışır (ASP.NET Core'daki authentication middleware gibi):
 *  1) "Authorization: Bearer <token>" başlığını okur
 *  2) Token'ı Firebase'e doğrulatır
 *  3) Rolü token'daki "admin" custom claim'inden okur, kullanıcıyı DB'de bulur/oluşturur
 *  4) Sonucu SecurityContext'e yazar → controller'lar ve kurallar bunu kullanır
 *
 * Bilerek @Component DEĞİL: öyle olsaydı Spring Boot onu ikinci kez, güvenlik
 * zincirinin dışında da çalıştırırdı. SecurityConfig içinde elle ekleniyor.
 */
public class FirebaseAuthFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(FirebaseAuthFilter.class);

    private final UserService userService;

    public FirebaseAuthFilter(UserService userService) {
        this.userService = userService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String header = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (header != null && header.startsWith("Bearer ")) {
            String idToken = header.substring(7);
            try {
                FirebaseToken decoded = FirebaseAuth.getInstance().verifyIdToken(idToken);

                // Rol, token'ın içindeki custom claim'den gelir: { "admin": true } → ADMIN
                // Claim'i token'a Firebase koyar ve imzalar; kullanıcı kendisi değiştiremez.
                Role role = Boolean.TRUE.equals(decoded.getClaims().get("admin")) ? Role.ADMIN : Role.USER;

                User user = userService.findOrCreate(decoded.getUid(), decoded.getEmail(), decoded.getName(), role);

                // Spring Security rolleri "ROLE_" önekiyle bekler: hasRole("ADMIN") → "ROLE_ADMIN"
                var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));

                AuthenticatedUser principal = new AuthenticatedUser(user.getId(), user.getFirebaseUid(),
                        user.getEmail(), role);

                var authentication = new UsernamePasswordAuthenticationToken(principal, null, authorities);
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } catch (Exception e) {
                // Geçersiz/süresi dolmuş token: kimlik atanmaz, korumalı adresler 401 döner.
                // Sebebi terminale yaz ki sessizce kaybolmasın.
                log.warn("Token doğrulanamadı ({}): {}", request.getRequestURI(), e.toString());
                SecurityContextHolder.clearContext();
            }
        }

        filterChain.doFilter(request, response); // İsteği zincirde bir sonrakine ilet
    }
}
