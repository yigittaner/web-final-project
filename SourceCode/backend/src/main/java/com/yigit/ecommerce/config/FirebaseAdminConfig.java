package com.yigit.ecommerce.config;

import java.io.FileInputStream;
import java.io.InputStream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;

import jakarta.annotation.PostConstruct;

/**
 * Uygulama açılırken Firebase Admin SDK'yı service account anahtarıyla başlatır.
 * Bundan sonra FirebaseAuth.getInstance().verifyIdToken(...) çağrılabilir.
 */
@Configuration
public class FirebaseAdminConfig {

    @Value("${firebase.service-account-file:}")
    private String serviceAccountFile;

    @PostConstruct   // Spring bu bean'i oluşturduktan hemen sonra bir kez çalışır
    public void init() {
        if (serviceAccountFile == null || serviceAccountFile.isBlank()) {
            // Anahtar verilmemişse Firebase başlatılmaz; korumalı endpoint'ler 401 döner
            return;
        }
        if (!FirebaseApp.getApps().isEmpty()) {
            return; // Zaten başlatılmış (ör. devtools yeniden yüklemesi)
        }
        try (InputStream in = new FileInputStream(serviceAccountFile)) {
            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(in))
                    // Java'nın kendi HTTP istemcisini kullan. Varsayılan Apache tabanlı istemci bu
                    // projedeki kütüphane sürümleriyle gzip'li cevabı iki kez açmaya çalışıyor ve
                    // Google'ın açık anahtarları indirilemiyordu ("Not in GZIP format").
                    .setHttpTransport(new NetHttpTransport())
                    .build();
            FirebaseApp.initializeApp(options);
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Firebase başlatılamadı. firebase.service-account-file yolunu kontrol et.", e);
        }
    }
}
