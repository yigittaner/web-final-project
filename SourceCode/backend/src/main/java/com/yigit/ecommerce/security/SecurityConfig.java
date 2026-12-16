package com.yigit.ecommerce.security;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.yigit.ecommerce.service.UserService;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, UserService userService) throws Exception {
        http
                // Token tabanlı API: cookie/oturum kullanmıyoruz → CSRF koruması gereksiz
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                // Her istek kendi token'ıyla gelir; sunucu oturum tutmaz
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // Hatalarda HTML login sayfası yerine JSON dön
                .exceptionHandling(eh -> eh
                        .authenticationEntryPoint((req, res, ex) ->
                                writeJsonError(res, 401, "Authentication required"))
                        .accessDeniedHandler((req, res, ex) ->
                                writeJsonError(res, 403, "You do not have permission to perform this action"))
                )
                .authorizeHttpRequests(auth -> auth
                        // Herkes: ürünleri ve ürün sorularını görebilir
                        .requestMatchers(HttpMethod.GET, "/api/products", "/api/products/**").permitAll()
                        // Spring'in iç hata sayfası: kapalı olursa her hata 401 gibi görünür
                        .requestMatchers("/error").permitAll()
                        // Sadece admin: ürün ekleme, stok güncelleme, soru cevaplama
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        // Geri kalan her şey (siparişler, soru sorma, /api/me...): giriş şart
                        .anyRequest().authenticated()
                )
                // Bizim filtremiz, Spring'in kendi giriş filtresinden ÖNCE çalışsın
                .addFilterBefore(new FirebaseAuthFilter(userService), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // Boş kullanıcı deposu: kullanıcı/şifre girişi kullanmıyoruz (giriş Firebase'de).
    // Bu bean olmasa Spring Boot açılışta "Using generated security password" diye
    // gereksiz bir varsayılan kullanıcı oluşturur.
    @Bean
    public UserDetailsService userDetailsService() {
        return new InMemoryUserDetailsManager();
    }

    // Tarayıcı, 5173'teki React'ın 8080'deki API'ye istek atmasına bu ayar sayesinde izin verir
    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins}") String allowedOrigins) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(allowedOrigins.split(",")));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    private static void writeJsonError(HttpServletResponse res, int status, String message) throws IOException {
        res.setStatus(status);
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"status\":" + status + ",\"message\":\"" + message + "\"}");
    }
}
