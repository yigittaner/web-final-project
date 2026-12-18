// Ürün detay sayfası (/products/:id): büyük görsel, bilgiler, adet seçip sepete ekleme, soru-cevap.
import { useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import {
  Alert, Box, Breadcrumbs, Button, Chip, Container, Divider, Link, Skeleton, Stack, Typography,
} from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ProductImage from "../components/ProductImage";
import StockBadge from "../components/StockBadge";
import QuantityPicker from "../components/QuantityPicker";
import ProductQuestions from "../components/ProductQuestions";
import ColorPicker from "../components/ColorPicker";
import SizePicker from "../components/SizePicker";
import { getProduct } from "../services/productService";
import { useCart } from "../context/CartContext";
import { useNotify } from "../context/NotificationContext";
import { categoryInfo } from "../utils/categories";
import { formatPrice } from "../utils/format";
import { apiErrorMessage } from "../utils/apiError";

export default function ProductDetail() {
  const { id } = useParams(); // Adresteki :id
  const { quantityOf, addItem } = useCart();
  const notify = useNotify();

  // Cevap + hangi id için geldiği: başka ürüne geçince eski ürün bir an bile görünmesin
  const [result, setResult] = useState({ id: undefined, product: null, error: "" });
  const [qty, setQty] = useState(1);
  // Seçilen renk/numara, hangi ürün için seçildiğiyle birlikte tutulur: başka ürüne geçince seçim sıfırlanır
  const [choice, setChoice] = useState({ id: undefined, color: null, size: null });
  const [optionError, setOptionError] = useState({ color: "", size: "" });
  const product = result.id === id ? result.product : null;
  const error = result.id === id ? result.error : "";

  useEffect(() => {
    let ignore = false;
    getProduct(id)
      .then((p) => { if (!ignore) setResult({ id, product: p, error: "" }); })
      .catch((err) => {
        if (!ignore) setResult({ id, product: null, error: apiErrorMessage(err, "Product not found.") });
      });
    return () => { ignore = true; };
  }, [id]);

  if (error) {
    return (
      <Container sx={{ py: 6 }}>
        <Alert severity="error" action={<Button component={RouterLink} to="/">Back to shop</Button>}>
          {error}
        </Alert>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container sx={{ py: 4 }}>
        <Skeleton variant="rounded" height={380} />
      </Container>
    );
  }

  const { label, Icon } = categoryInfo(product.category);
  const hasColors = product.colors.length > 0;
  const hasSizes = product.sizes.length > 0;
  const color = choice.id === id ? choice.color : null;
  const size = choice.id === id ? choice.size : null;
  // Stok renkler arasında ortak: sepetteki TÜM renkler düşülerek daha kaç tane eklenebilir
  const available = product.stock - quantityOf(product.id);
  const selectedQty = Math.min(qty, available);

  // name: "color" ya da "size"; diğer seçim korunur
  function handleOption(name, value) {
    setChoice((prev) => ({ ...(prev.id === id ? prev : { color: null, size: null }), id, [name]: value }));
    setOptionError((prev) => ({ ...prev, [name]: "" }));
  }

  function handleAdd() {
    const errors = {
      color: hasColors && !color ? "Choose a color first" : "",
      size: hasSizes && !size ? "Choose a size first" : "",
    };
    if (errors.color || errors.size) {
      setOptionError(errors);
      return;
    }
    addItem(product, selectedQty, { color, size });
    const details = [color, size && `size ${size}`].filter(Boolean).join(", ");
    notify(`${selectedQty} × ${product.name}${details ? ` (${details})` : ""} added to cart`);
    setQty(1);
  }

  return (
    <Container sx={{ py: 4 }}>
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">Shop</Link>
        <Link component={RouterLink} to={`/?category=${product.category}`} underline="hover" color="inherit">
          {label}
        </Link>
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      {/* Mobilde alt alta, geniş ekranda yan yana */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: { xs: 3, md: 6 } }}>
        <ProductImage key={product.imageUrl} src={product.imageUrl} category={product.category}
                      alt={product.name} height={420} sx={{ borderRadius: 3 }} />

        <Box>
          <Chip icon={<Icon />} label={label} size="small" variant="outlined" sx={{ mb: 1.5 }} />
          <Typography variant="h4" sx={{ fontWeight: 700 }}>{product.name}</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>by {product.brand}</Typography>

          <Stack direction="row" spacing={2} sx={{ alignItems: "center", my: 2.5 }}>
            <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>{formatPrice(product.price)}</Typography>
            <StockBadge product={product} size="medium" />
          </Stack>

          <Typography sx={{ lineHeight: 1.8 }}>{product.description}</Typography>

          <Divider sx={{ my: 3 }} />

          {hasColors && product.stock > 0 && (
            <Box sx={{ mb: 3 }}>
              <ColorPicker colors={product.colors} value={color}
                           onChange={(c) => handleOption("color", c)} error={optionError.color} />
            </Box>
          )}
          {hasSizes && product.stock > 0 && (
            <Box sx={{ mb: 3 }}>
              <SizePicker sizes={product.sizes} value={size}
                          onChange={(s) => handleOption("size", s)} error={optionError.size} />
            </Box>
          )}

          {product.stock === 0 ? (
            <Alert severity="warning">This item is currently out of stock.</Alert>
          ) : available <= 0 ? (
            <Alert severity="info">
              All {product.stock} available units are already in your{" "}
              <Link component={RouterLink} to="/cart">cart</Link>.
            </Alert>
          ) : (
            <Stack direction="row" spacing={2} sx={{ alignItems: "center", flexWrap: "wrap" }} useFlexGap>
              <QuantityPicker value={selectedQty} onChange={setQty} max={available} />
              <Button size="large" variant="contained" startIcon={<AddShoppingCartIcon />} onClick={handleAdd}>
                Add to cart
              </Button>
            </Stack>
          )}

          <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 3, color: "text.secondary" }}>
            <LocalShippingOutlinedIcon fontSize="small" />
            <Typography variant="body2">Free shipping on all orders · Ships in 1–2 business days</Typography>
          </Stack>
        </Box>
      </Box>

      <ProductQuestions productId={product.id} />
    </Container>
  );
}
