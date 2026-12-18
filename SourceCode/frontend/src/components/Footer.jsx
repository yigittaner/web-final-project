// Alt bilgi: her sayfanın en altında marka, kategoriler ve kısa bilgiler.
import { Box, Container, Link, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { CATEGORIES } from "../utils/categories";
import { brand } from "../theme";

// Yıl bir kez, dosya yüklenirken hesaplanır (her çizimde yeniden hesaplamaya gerek yok)
const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: brand.charcoal, color: brand.slate, mt: 8, py: 5 }}>
      <Container>
        <Stack direction={{ xs: "column", md: "row" }} spacing={4} sx={{ justifyContent: "space-between" }}>
          <Box sx={{ maxWidth: 320 }}>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", mb: 1 }}>
              <Box component="img" src="/logo-mark.png" alt="" sx={{ width: 36, height: 36, borderRadius: "50%" }} />
              <Typography variant="h6" sx={{ color: brand.snow, fontWeight: 700, letterSpacing: 1 }}>
                TNR <Box component="span" sx={{ fontWeight: 500, color: brand.slate }}>Camping</Box>
              </Typography>
            </Stack>
            <Typography variant="body2">
              Outdoor and adventure gear for camping, hiking, running, cycling and training.
            </Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" sx={{ color: brand.snow, mb: 1 }}>Shop</Typography>
            <Stack spacing={0.5}>
              {CATEGORIES.map(({ value, label }) => (
                <Link key={value} component={RouterLink} to={`/?category=${value}`}
                      underline="hover" color="inherit" variant="body2">
                  {label}
                </Link>
              ))}
            </Stack>
          </Box>

          <Box>
            <Typography variant="subtitle2" sx={{ color: brand.snow, mb: 1 }}>Good to know</Typography>
            <Stack spacing={0.5}>
              <Typography variant="body2">Free shipping on all orders</Typography>
              <Typography variant="body2">Ships in 1–2 business days</Typography>
              <Typography variant="body2">Questions? Ask on any product page</Typography>
            </Stack>
          </Box>
        </Stack>

        <Typography variant="caption" sx={{ display: "block", mt: 4, pt: 2, borderTop: 1, borderColor: "rgba(255,255,255,.08)" }}>
          © {YEAR} TNR Camping · Web Design and Programming course project
        </Typography>
      </Container>
    </Box>
  );
}
