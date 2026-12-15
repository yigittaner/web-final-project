// Uygulamanın renk ve yazı ayarları (MUI tema). Outdoor/doğa hissi için yeşil + turuncu.
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: { main: "#2e7d32" },   // orman yeşili: ana butonlar, üst menü
    secondary: { main: "#ef6c00" }, // turuncu: vurgular, "Son 3 ürün!" rozeti
    background: { default: "#f6f7f4" },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "'Segoe UI', Roboto, system-ui, sans-serif",
    button: { textTransform: "none", fontWeight: 600 }, // BÜYÜK HARF butonlar yerine normal yazı
  },
});

export default theme;
