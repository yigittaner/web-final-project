// Ürün görseli. Fotoğraflar farklı oranlarda (kare, dikey, yatay) olduğu için kırpılmaz,
// beyaz zemine sığdırılır (contain): ürünün hiçbir kenarı kesilmez.
// Dosya yoksa / yüklenemezse kategori ikonlu sade bir kutu gösterir (kırık resim ikonu görünmesin diye).
import { useState } from "react";
import { Box } from "@mui/material";
import { categoryInfo } from "../utils/categories";
import { brand } from "../theme";

export default function ProductImage({ src, category, alt, height = 200, sx }) {
  const [failed, setFailed] = useState(false);
  const { Icon } = categoryInfo(category);

  if (!src || failed) {
    return (
      <Box
        role="img" aria-label={alt}
        sx={{
          height, display: "flex", alignItems: "center", justifyContent: "center",
          bgcolor: "#e9ecef", color: brand.slate, ...sx,
        }}
      >
        <Icon sx={{ fontSize: Math.min(72, height / 2.5) }} />
      </Box>
    );
  }

  return (
    <Box
      component="img" src={src} alt={alt} onError={() => setFailed(true)}
      sx={{ height, width: "100%", objectFit: "contain", bgcolor: "#fff", display: "block", ...sx }}
    />
  );
}
