// Firebase hata kodlarını kullanıcının anlayacağı Türkçe mesajlara çevirir.
// Firebase hatası şöyle bir nesnedir: { code: "auth/wrong-password", message: "Firebase: Error (...)" }

// Kod → mesaj haritası: yeni bir kod eklemek için sadece bir satır eklemek yeterli
const MESSAGES = {
  // Güvenlik: "e-posta kayıtlı değil" demiyoruz; yoksa hangi e-postaların
  // sitede kayıtlı olduğu tek tek denenerek öğrenilebilir.
  "auth/invalid-credential": "E-posta veya şifre hatalı.",
  "auth/wrong-password": "E-posta veya şifre hatalı.",
  "auth/user-not-found": "E-posta veya şifre hatalı.",

  "auth/invalid-email": "Geçerli bir e-posta adresi girin.",
  "auth/missing-password": "Şifrenizi girin.",
  "auth/email-already-in-use": "Bu e-posta ile zaten bir hesap var. Giriş yapmayı deneyin.",
  "auth/weak-password": "Şifre en az 6 karakter olmalı.",
  "auth/too-many-requests": "Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.",
  "auth/network-request-failed": "İnternet bağlantısı kurulamadı. Bağlantınızı kontrol edin.",
  "auth/user-disabled": "Bu hesap devre dışı bırakılmış.",
};

export function authErrorMessage(error) {
  return MESSAGES[error?.code] ?? "Bir hata oluştu, lütfen tekrar deneyin.";
}
