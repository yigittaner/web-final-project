// Sepet: bütün sayfalarda erişilebilen durum. localStorage'da saklanır → sayfa yenilense de kaybolmaz.
// Sepet tarayıcıda tutulur; fiyat ve stok asıl olarak sipariş anında backend'de kontrol edilir.
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "tnr-cart";

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return []; // Bozuk veri varsa boş sepetle başla
  }
}

export function CartProvider({ children }) {
  // Her satır: { productId, name, price, imageUrl, category, stock, quantity }
  const [items, setItems] = useState(loadCart);

  // Sepet her değiştiğinde localStorage'a yaz
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // Ürünü ekle; zaten varsa adedini artır. Stoktan fazlasına izin verme.
  function addItem(product, quantity = 1) {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id
            ? { ...i, stock: product.stock, quantity: Math.min(i.quantity + quantity, product.stock) }
            : i
        );
      }
      return [...prev, {
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        category: product.category,
        stock: product.stock,
        quantity: Math.min(quantity, product.stock),
      }];
    });
  }

  function setQuantity(productId, quantity) {
    setItems((prev) => prev.map((i) =>
      i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) } : i
    ));
  }

  function removeItem(productId) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clearCart() {
    setItems([]);
  }

  // Türetilmiş değerler: items değişmedikçe yeniden hesaplanmaz
  const { count, total } = useMemo(() => ({
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    total: items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0),
  }), [items]);

  const value = { items, count, total, addItem, setQuantity, removeItem, clearCart };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext);
}
