package com.yigit.ecommerce.config;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import com.google.firebase.FirebaseApp;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.UserRecord;

/**
 * Uygulama açılışında, app.admin.emails listesindeki Firebase kullanıcılarına
 * { "admin": true } custom claim'ini atar.
 *
 * Custom claim'i sadece Admin SDK (yani bu backend, service account ile) atayabilir;
 * frontend veya kullanıcı kendisi atayamaz. Claim bir kez atanınca Firebase'de kalıcıdır.
 *
 * Not: Kullanıcı önce siteden kayıt olmuş olmalı. Claim, kullanıcının bir SONRAKİ
 * token'ında görünür (çıkış-giriş yapınca ya da token yenilenince).
 */
@Component
public class AdminClaimInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminClaimInitializer.class);

    @Value("${app.admin.emails:}")
    private String adminEmailsCsv;

    @Override
    public void run(ApplicationArguments args) {
        if (FirebaseApp.getApps().isEmpty() || adminEmailsCsv.isBlank()) {
            return; // Firebase başlatılmamış ya da admin listesi boş
        }

        for (String raw : adminEmailsCsv.split(",")) {
            String email = raw.trim();
            if (email.isEmpty()) continue;
            try {
                UserRecord user = FirebaseAuth.getInstance().getUserByEmail(email);
                if (!Boolean.TRUE.equals(user.getCustomClaims().get("admin"))) {
                    FirebaseAuth.getInstance().setCustomUserClaims(user.getUid(), Map.of("admin", true));
                    log.info("Admin claim atandı: {}", email);
                }
            } catch (FirebaseAuthException e) {
                log.warn("Admin claim atanamadı ({}): önce bu e-postayla siteden kayıt olun. [{}]",
                        email, e.getAuthErrorCode());
            }
        }
    }
}
