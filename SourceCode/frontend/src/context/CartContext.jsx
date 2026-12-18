// Sepet: bütün sayfalarda erişilebilen durum. localStorage'da saklanır → sayfa yenilense de kaybolmaz.
// Sepet tarayıcıda tutulur; fiyat ve stok asıl olarak sipariş anında backend'de kontrol edilir.
//
// Renkli/numaralı ürünlerde her renk+numara ayrı bir satırdır (2 mavi + 1 siyah eldiven = 2 satır).
// Stok ise seçenekler arasında ORTAK: bir ürünün sepetteki toplamı (tüm renk/numaralar) stoğu geçemez.
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "tnr-cart";

// Satırın kimliği: ürün + renk + numara ("12|Blue|", "7||42"); seçeneksiz üründe "12||"
// eslint-disable-next-line react-refresh/only-export-components
export function lineKey(productId, color, size) {
  return `${productId}|${color ?? ""}|${size ?? ""}`;
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
    // Key her açılışta yeniden üretilir: renk/numara özelliğinden önce eklenmiş eski satırlar da uyumlu olsun
    return saved.map((i) => ({ color: null, size: null, ...i, key: lineKey(i.productId, i.color, i.size) }));
  } catch {
    return []; // Bozuk veri varsa boş sepetle başla
  }
}

export function CartProvider({ children }) {
  // Her satır: { key, productId, color, size, name, price, imageUrl, category, stock, quantity }
  const [items, setItems] = useState(loadCart);

  // Sepet her değiştiğinde localStorage'a yaz
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // Bir ürünün sepetteki toplam adedi (tüm renkler); exceptKey verilirse o satır hariç
  function quantityOf(productId, exceptKey) {
    return items
      .filter((i) => i.productId === productId && i.key !== exceptKey)
      .reduce((sum, i) => sum + i.quantity, 0);
  }

  // Ürünü ekle; aynı ürün+renk+numara zaten varsa adedini artır. Ürünün toplamı stoğu geçemez.
  function addItem(product, quantity = 1, { color = null, size = null } = {}) {
    const key = lineKey(product.id, color, size);
    setItems((prev) => {
      const others = prev.filter((i) => i.productId === product.id && i.key !== key)
                         .reduce((sum, i) => sum + i.quantity, 0);
      const room = Math.max(0, product.stock - others); // Bu satıra en fazla kaç adet sığar
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, stock: product.stock, quantity: Math.min(i.quantity + quantity, room) } : i
        );
      }
      if (room === 0) return prev;
      return [...prev, {
        key,
        productId: product.id,
        color,
        size,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        category: product.category,
        stock: product.stock,
        quantity: Math.min(quantity, room),
      }];
    });
  }

  function setQuantity(key, quantity) {
    setItems((prev) => prev.map((i) => {
      if (i.key !== key) return i;
      const others = prev.filter((o) => o.productId === i.productId && o.key !== key)
                         .reduce((sum, o) => sum + o.quantity, 0);
      return { ...i, quantity: Math.max(1, Math.min(quantity, i.stock - others)) };
    }));
  }

  function removeItem(key) {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }

  function clearCart() {
    setItems([]);
  }

  // Türetilmiş değerler: items değişmedikçe yeniden hesaplanmaz
  const { count, total } = useMemo(() => ({
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    total: items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0),
  }), [items]);

  const value = { items, count, total, quantityOf, addItem, setQuantity, removeItem, clearCart };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext);
}
