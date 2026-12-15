// Giriş yapmamış kullanıcıyı /login'e gönderir (ör. Siparişlerim sayfası için)
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null; // Firebase henüz "giriş yapılmış mı" cevabını vermedi
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}
