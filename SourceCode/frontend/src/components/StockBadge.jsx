// Stok durumu rozeti: "Out of stock" (kırmızı) veya "Only N left!" (turuncu).
// lowStock kararı backend'den gelir (DtoMapper.LOW_STOCK_THRESHOLD = 3); kural tek yerde.
import { Chip } from "@mui/material";

export default function StockBadge({ product, size = "small" }) {
  if (product.stock === 0) {
    return <Chip label="Out of stock" color="error" size={size} variant="outlined" />;
  }
  if (product.lowStock) {
    return <Chip label={`Only ${product.stock} left!`} color="warning" size={size} />;
  }
  return null;
}
