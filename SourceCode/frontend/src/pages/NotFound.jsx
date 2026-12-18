// Olmayan bir adrese gidilirse (ör. /abc) boş sayfa yerine yol gösteren bir mesaj
import { Button, Container, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: 10, textAlign: "center" }}>
      <Typography variant="h3" sx={{ fontWeight: 700 }}>404</Typography>
      <Typography variant="h6" sx={{ mt: 1 }}>This trail doesn't lead anywhere.</Typography>
      <Button variant="contained" component={RouterLink} to="/" sx={{ mt: 3 }}>Back to shop</Button>
    </Container>
  );
}
