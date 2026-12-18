// Admin paneli API çağrıları. Hepsi /api/admin/** altında: backend sadece ADMIN rolüne izin verir
// (SecurityConfig). Token'ı axios interceptor ekler; admin olmayan biri çağırırsa 403 döner.
import api from "../api/axios";

// Sekme 1: yeni ürün. product = { name, description, brand, price, stock, category, imageUrl, colors, sizes }
export async function createProduct(product) {
  const { data } = await api.post("/admin/products", product);
  return data;
}

// Sekme 2: stok güncelle (PATCH: ürünün sadece bir alanı değişiyor)
export async function updateStock(productId, stock) {
  const { data } = await api.patch(`/admin/products/${productId}/stock`, { stock });
  return data;
}

// Sekme 3: cevapsız sorular (en eski üstte), sayısı ve cevaplama
export async function getUnansweredQuestions() {
  const { data } = await api.get("/admin/questions/unanswered");
  return data;
}

export async function getUnansweredCount() {
  const { data } = await api.get("/admin/questions/unanswered/count");
  return data.count;
}

export async function answerQuestion(questionId, answerText) {
  const { data } = await api.put(`/admin/questions/${questionId}/answer`, { answerText });
  return data;
}

// Sekme 4: müşterilerden gelen bütün siparişler (en yeni üstte, müşteri e-postasıyla)
export async function getAllOrders() {
  const { data } = await api.get("/admin/orders");
  return data;
}
