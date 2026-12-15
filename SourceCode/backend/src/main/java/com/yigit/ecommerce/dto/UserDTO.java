package com.yigit.ecommerce.dto;

import com.yigit.ecommerce.entity.Role;

/**
 * API'nin dışarıya gösterdiği kullanıcı bilgisi.
 * firebaseUid gibi iç alanları bilerek göstermiyoruz.
 */
public record UserDTO(Long id, String email, Role role) {
}
