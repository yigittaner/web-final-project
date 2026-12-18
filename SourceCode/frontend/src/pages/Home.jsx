// Ana sayfa: karşılama bandı + kategori filtresi + ürün listesi.
// Seçili kategori adreste tutulur (/?category=HIKING) → link paylaşılabilir, geri tuşu çalışır.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Alert, Box, Chip, Container, Skeleton, Stack, Typography } from "@mui/material";
import ProductCard from "../components/ProductCard";
import { getProducts } from "../services/productService";
import { CATEGORIES } from "../utils/categories";
import { apiErrorMessage } from "../utils/apiError";
import { brand } from "../theme";

// Ekran genişliğine göre sütun sayısı: telefon 1, tablet 2, laptop 3, geniş ekran 4
const gridColumns = { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(4, 1fr)" };

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category"); // null = hepsi

  // Son gelen cevap ve hangi kategori için geldiği. "Yükleniyor mu?" ayrı state değil,
  // buradan türetiliyor: cevap şu anki kategoriye ait değilse hâlâ yükleniyordur.
  const [result, setResult] = useState({ category: undefined, products: [], error: "" });
  const loading = result.category !== category;
  const { products, error } = result;

  // Kategori değişince ürünleri yeniden çek
  useEffect(() => {
    let ignore = false; // Hızlı kategori değişiminde eski cevabın yenisinin üstüne yazmasını engeller
    getProducts(category)
      .then((data) => { if (!ignore) setResult({ category, products: data, error: "" }); })
      .catch((err) => { if (!ignore) setResult({ category, products: [], error: apiErrorMessage(err) }); });
    return () => { ignore = true; };
  }, [category]);

  function selectCategory(value) {
    setSearchParams(value ? { category: value } : {});
  }

  return (
    <>
      {/* Karşılama bandı: logonun koyu zemini */}
      <Box sx={{ bgcolor: brand.charcoal, color: brand.snow, py: { xs: 4, md: 6 } }}>
        <Container sx={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="overline" sx={{ color: brand.slate, letterSpacing: 3 }}>
              Outdoor &amp; Adventure
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 700, fontSize: { xs: 30, md: 44 } }}>
              Gear up for your next trail.
            </Typography>
            <Typography sx={{ color: brand.slate, mt: 1.5, maxWidth: 520 }}>
              Tents, boots, packs and training gear — picked for real days outside.
            </Typography>
          </Box>
          <Box component="img" src="/logo.jpg" alt="TNR Camping"
               sx={{ width: 200, borderRadius: 3, display: { xs: "none", md: "block" } }} />
        </Container>
      </Box>

      <Container sx={{ py: 4 }}>
        {/* Kategori filtresi */}
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap", mb: 3 }}>
          <Chip label="All" clickable color={!category ? "primary" : "default"}
                variant={!category ? "filled" : "outlined"} onClick={() => selectCategory(null)} />
          {CATEGORIES.map(({ value, label, Icon }) => (
            <Chip
              key={value} label={label} icon={<Icon />} clickable
              color={category === value ? "primary" : "default"}
              variant={category === value ? "filled" : "outlined"}
              onClick={() => selectCategory(value)}
            />
          ))}
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <Box sx={{ display: "grid", gridTemplateColumns: gridColumns, gap: 3 }}>
          {loading
            // Yüklenirken boş ekran yerine kart iskeletleri (kullanıcı bir şeyin geldiğini görür)
            ? Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} variant="rounded" height={340} />
              ))
            : products.map((p) => <ProductCard key={p.id} product={p} />)}
        </Box>

        {!loading && !error && products.length === 0 && (
          <Typography color="text.secondary" sx={{ textAlign: "center", py: 6 }}>
            No products in this category yet.
          </Typography>
        )}
      </Container>
    </>
  );
}
