// Uygulamanın renk ve yazı ayarları (MUI tema). Renkler TNR Camping logosundan alındı:
// koyu antrasit zemin, arduvaz grisi dağlar, çam yeşili ağaç.
import { createTheme } from "@mui/material/styles";

// Logo renkleri: tek yerde tanımlı, gerekirse başka bileşenler de import eder
export const brand = {
  charcoal: "#161b22", // logonun arka planı → üst menü
  slate: "#8a96a3",    // dağlar ve çember
  pine: "#2f5d3e",     // çam ağacı → ana butonlar
  snow: "#e8ecef",     // "TNR" yazısı
};

const theme = createTheme({
  palette: {
    primary: { main: brand.pine },            // butonlar, seçili sekme, linkler
    secondary: { main: "#4f5d6b" },           // ikincil vurgu: arduvaz grisinin koyusu
    warning: { main: "#e08a1e" },             // "Only 3 left!" rozeti (dikkat çeksin)
    background: { default: "#f3f4f5", paper: "#ffffff" },
    text: { primary: "#1d232a" },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "'Segoe UI', Roboto, system-ui, sans-serif",
    button: { textTransform: "none", fontWeight: 600 }, // BÜYÜK HARF butonlar yerine normal yazı
  },
  components: {
    // Üst menü her sayfada logonun koyu zemin rengiyle
    MuiAppBar: {
      styleOverrides: { root: { backgroundColor: brand.charcoal, color: brand.snow } },
    },
  },
});

export default theme;
