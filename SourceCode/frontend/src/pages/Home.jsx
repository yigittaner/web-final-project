// Ana sayfa. Şimdilik sadece giriş testini gösteriyor; 18 Ara'da ürün listesi buraya gelecek.
import { Alert, Container, Typography } from "@mui/material";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user, me } = useAuth();

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Ürünler
      </Typography>

      {/* Geçici test kutusu: /api/me'den dönen bilgi (ürün listesi gelince kaldırılacak) */}
      {!user && <Alert severity="info">Giriş yapmadın.</Alert>}
      {user && me && (
        <Alert severity="success">
          Backend seni tanıdı → id: {me.id}, e-posta: {me.email}, rol: <b>{me.role}</b>
        </Alert>
      )}
      {user && !me && (
        <Alert severity="warning">
          Firebase'e giriş yapıldı ama backend'den cevap alınamadı (backend çalışıyor mu?).
        </Alert>
      )}
    </Container>
  );
}
