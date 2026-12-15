package com.yigit.ecommerce.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.yigit.ecommerce.entity.Role;
import com.yigit.ecommerce.entity.User;
import com.yigit.ecommerce.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;

    // Constructor injection: Spring, UserRepository'yi buraya kendisi verir
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Firebase'den gelen kullanıcıyı kendi DB'mizde bulur; ilk girişiyse kaydeder.
     * Böylece siparişler ve sorular users tablosuna (user_id) bağlanabilir.
     *
     * Rolün asıl kaynağı Firebase token'ındaki "admin" claim'i. Buradaki role sütunu
     * onun bir kopyası: admin panelinde/pgAdmin'de kimin admin olduğunu görmek için.
     */
    @Transactional
    public User findOrCreate(String firebaseUid, String email, String fullName, Role roleFromToken) {
        User user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseGet(() -> {
                    User u = new User();
                    u.setFirebaseUid(firebaseUid);
                    u.setEmail(email);
                    u.setFullName(fullName);
                    return u;
                });

        // Claim sonradan değiştiyse (ör. biri admin yapıldıysa) DB'deki kopyayı da güncelle
        if (user.getRole() != roleFromToken || user.getId() == null) {
            user.setRole(roleFromToken);
            user = userRepository.save(user);
        }
        return user;
    }
}
