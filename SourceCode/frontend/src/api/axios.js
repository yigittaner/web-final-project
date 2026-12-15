// Backend'e giden bütün istekler bu nesne üzerinden yapılır.
import axios from "axios";
import { auth } from "../firebase";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // http://localhost:8080/api
  timeout: 10000,
});

// Interceptor: her istek gönderilmeden HEMEN ÖNCE çalışır.
// Giriş yapılmışsa Firebase ID token'ını "Authorization: Bearer <token>" olarak ekler.
// Backend'deki FirebaseAuthFilter bu başlığı okuyup doğruluyor.
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    // getIdToken(): token'ın süresi (1 saat) dolmuşsa Firebase otomatik yeniler
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
