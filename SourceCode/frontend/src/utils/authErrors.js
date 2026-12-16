// Firebase hata kodlarını kullanıcının anlayacağı (İngilizce) mesajlara çevirir.
// Firebase hatası şöyle bir nesnedir: { code: "auth/wrong-password", message: "Firebase: Error (...)" }

// Kod → mesaj haritası: yeni bir kod eklemek için sadece bir satır eklemek yeterli
const MESSAGES = {
  // Güvenlik: "e-posta kayıtlı değil" demiyoruz; yoksa hangi e-postaların
  // sitede kayıtlı olduğu tek tek denenerek öğrenilebilir.
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "Incorrect email or password.",

  "auth/invalid-email": "Please enter a valid email address.",
  "auth/missing-password": "Please enter your password.",
  "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/network-request-failed": "Network error. Please check your connection.",
  "auth/user-disabled": "This account has been disabled.",
};

export function authErrorMessage(error) {
  return MESSAGES[error?.code] ?? "Something went wrong. Please try again.";
}
