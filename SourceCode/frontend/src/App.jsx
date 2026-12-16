// Sayfa yönlendirmeleri (router): hangi adreste hangi sayfa açılacak
import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import RequireAuth from "./components/RequireAuth";
import RequireAdmin from "./components/RequireAdmin";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        {/* Herkese açık */}
        <Route path="/" element={<Home />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        {/* Giriş gerekli */}
        <Route path="/orders" element={<RequireAuth><Orders /></RequireAuth>} />
        {/* Sadece admin */}
        <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
        {/* Tanımsız her adres */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
