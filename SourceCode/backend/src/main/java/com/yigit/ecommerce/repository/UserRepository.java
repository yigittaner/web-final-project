package com.yigit.ecommerce.repository;

import com.yigit.ecommerce.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    // SELECT * FROM users WHERE firebase_uid = ?
    Optional<User> findByFirebaseUid(String firebaseUid);
}
