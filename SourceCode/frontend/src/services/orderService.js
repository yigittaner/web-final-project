// Sipariş API çağrıları (ikisi de giriş ister; token'ı axios interceptor ekler)
import api from "../api/axios";

// items: [{ productId, quantity }] — fiyat gönderilmez, backend DB'den okur
export async function placeOrder({ items, shippingAddress, phone }) {
  const { data } = await api.post("/orders", { items, shippingAddress, phone });
  return data;
}

export async function getMyOrders() {
  const { data } = await api.get("/orders/me");
  return data;
}
