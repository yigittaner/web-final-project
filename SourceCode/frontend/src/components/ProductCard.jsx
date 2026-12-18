// Ürün listesindeki tek kart: görsel, ad, marka, fiyat, stok rozeti, "Add to cart" butonu.
// Renkli/numaralı ürünlerde sepete karttan eklenmez (seçim gerekli): buton detay sayfasına götürür.
import { Box, Button, Card, CardActionArea, CardContent, Typography } from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import { Link as RouterLink } from "react-router-dom";
import ProductImage from "./ProductImage";
import StockBadge from "./StockBadge";
import { ColorDots } from "./ColorPicker";
import { useCart } from "../context/CartContext";
import { useNotify } from "../context/NotificationContext";
import { formatPrice } from "../utils/format";
import { categoryInfo } from "../utils/categories";

export default function ProductCard({ product }) {
  const { quantityOf, addItem } = useCart();
  const notify = useNotify();
  const outOfStock = product.stock === 0;
  const hasColors = product.colors?.length > 0;
  const hasSizes = product.sizes?.length > 0;
  // Seçim gerekiyorsa butonun yazısı neyin seçileceğini söyler
  const chooseLabel = hasColors && hasSizes ? "Choose options" : hasSizes ? "Choose size" : "Choose color";
  const inCart = quantityOf(product.id);

  function handleAdd() {
    if (inCart >= product.stock) {
      notify(`You already have all ${product.stock} in your cart`, "warning");
      return;
    }
    addItem(product, 1);
    notify(`${product.name} added to cart`);
  }

  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%", display: "flex", flexDirection: "column",
        transition: "transform .15s, box-shadow .15s",
        "&:hover": { transform: "translateY(-3px)", boxShadow: 3 }, // Üzerine gelince hafif yükselir
      }}
    >
      {/* Kartın üst kısmı tıklanınca detay sayfasına gider */}
      <CardActionArea component={RouterLink} to={`/products/${product.id}`} sx={{ flexGrow: 1 }}>
        <Box sx={{ position: "relative" }}>
          <ProductImage key={product.imageUrl} src={product.imageUrl} category={product.category}
                        alt={product.name} height={190} />
          {/* Rozet görselin sol üst köşesinde */}
          <Box sx={{ position: "absolute", top: 10, left: 10 }}>
            <StockBadge product={product} />
          </Box>
        </Box>
        <CardContent>
          <Typography variant="caption" color="text.secondary">
            {product.brand} · {categoryInfo(product.category).label}
          </Typography>
          <Typography variant="subtitle1" fontWeight={600} lineHeight={1.3} sx={{ mt: 0.25 }}>
            {product.name}
          </Typography>
          <Typography variant="h6" fontWeight={700} color="primary" sx={{ mt: 1 }}>
            {formatPrice(product.price)}
          </Typography>
          <ColorDots colors={product.colors} />
          {hasSizes && (
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
              Sizes {product.sizes[0]}–{product.sizes[product.sizes.length - 1]}
            </Typography>
          )}
        </CardContent>
      </CardActionArea>

      <Box sx={{ px: 2, pb: 2 }}>
        {(hasColors || hasSizes) && !outOfStock ? (
          // Renk/numara seçmeden sepete eklenemez → detay sayfasına git
          <Button fullWidth variant="outlined" startIcon={<TuneOutlinedIcon />}
                  component={RouterLink} to={`/products/${product.id}`}>
            {chooseLabel}
          </Button>
        ) : (
          <Button
            fullWidth variant={outOfStock ? "outlined" : "contained"}
            startIcon={!outOfStock && <AddShoppingCartIcon />}
            disabled={outOfStock} onClick={handleAdd}
          >
            {outOfStock ? "Out of stock" : "Add to cart"}
          </Button>
        )}
      </Box>
    </Card>
  );
}
