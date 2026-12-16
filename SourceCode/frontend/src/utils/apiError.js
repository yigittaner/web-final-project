// Backend hatasından kullanıcıya gösterilecek mesajı çıkarır.
// Backend her hatada { status, message, fieldErrors? } döner (GlobalExceptionHandler → ApiError).
export function apiErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (!err?.response) {
    // Cevap hiç gelmediyse: backend kapalı ya da internet yok
    return "Can't reach the server. Please try again in a moment.";
  }
  const data = err.response.data;
  // Doğrulama hatasında ilk alanın mesajını göster (ör. "Enter a valid phone number")
  const firstFieldError = data?.fieldErrors && Object.values(data.fieldErrors)[0];
  return firstFieldError || data?.message || fallback;
}
