// Ana sayfa. Şimdilik sadece giriş testini gösteriyor; 18 Ara'da ürün listesi buraya gelecek.
import { Alert, Container, Typography } from "@mui/material";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user, me } = useAuth();

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Products
      </Typography>

      {/* Geçici test kutusu: /api/me'den dönen bilgi (ürün listesi gelince kaldırılacak) */}
      {!user && <Alert severity="info">You are not signed in.</Alert>}
      {user && me && (
        <Alert severity="success">
          Signed in → id: {me.id}, email: {me.email}, role: <b>{me.role}</b>
        </Alert>
      )}
      {user && !me && (
        <Alert severity="warning">
          Signed in to Firebase, but the server did not respond. Please try again later.
        </Alert>
      )}
    </Container>
  );
}
