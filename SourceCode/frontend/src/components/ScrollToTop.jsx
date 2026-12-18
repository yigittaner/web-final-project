// Sayfa değişince en üste kaydırır. React Router sayfa geçişinde kaydırma konumunu sıfırlamaz:
// listenin altındaki bir ürüne tıklayınca detay sayfası da aşağıdan açılırdı.
// Sadece adres yolu (pathname) değişince çalışır; "?category=" filtresi değişince sayfa yerinde kalır.
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null; // Ekrana bir şey çizmez, sadece davranış ekler
}
