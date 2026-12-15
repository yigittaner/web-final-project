// Admin olmayanı ana sayfaya gönderir.
// Not: Bu sadece arayüzü gizler. Asıl koruma backend'de (/api/admin/** → hasRole("ADMIN")).
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RequireAdmin({ children }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}
