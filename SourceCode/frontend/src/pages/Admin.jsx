// Admin paneli: 19 Ara'da 3 sekme (Ürün Ekle, Stok Güncelle, Mesajlar) buraya gelecek.
import { Container, Typography } from "@mui/material";

export default function Admin() {
  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700}>Admin Panel</Typography>
      <Typography color="text.secondary">Only administrators can see this page.</Typography>
    </Container>
  );
}
