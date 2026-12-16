// Ürün ve soru-cevap API çağrıları. Bileşenler axios'u doğrudan değil bu fonksiyonları kullanır;
// adres değişirse sadece burası değişir (backend'deki Service katmanının frontend'deki karşılığı).
import api from "../api/axios";

export async function getProducts(category) {
  // category boşsa parametre hiç gönderilmez → tüm ürünler
  const { data } = await api.get("/products", { params: category ? { category } : {} });
  return data;
}

export async function getProduct(id) {
  const { data } = await api.get(`/products/${id}`);
  return data;
}

export async function getQuestions(productId) {
  const { data } = await api.get(`/products/${productId}/questions`);
  return data;
}

export async function askQuestion(productId, questionText) {
  const { data } = await api.post(`/products/${productId}/questions`, { questionText });
  return data;
}
