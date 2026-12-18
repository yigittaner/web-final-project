// Sepet + sipariş verme (checkout). Sepete herkes bakabilir; sipariş vermek için giriş şart.
import { useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import {
  Alert, Box, Button, Container, Divider, IconButton, Paper, Stack, TextField, Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import ProductImage from "../components/ProductImage";
import QuantityPicker from "../components/QuantityPicker";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotificationContext";
import { placeOrder } from "../services/orderService";
import { formatPrice } from "../utils/format";
import { swatchColor } from "../utils/colors";
import { apiErrorMessage } from "../utils/apiError";

export default function Cart() {
  const { items, total, quantityOf, setQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();

  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Boş sepet: özür dilemek yerine alışverişe davet
  if (items.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 10, textAlign: "center" }}>
        <ShoppingCartOutlinedIcon sx={{ fontSize: 64, color: "text.secondary" }} />
        <Typography variant="h5" sx={{ fontWeight: 700, mt: 2 }}>Your cart is empty</Typography>
        <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
          Find something for your next adventure.
        </Typography>
        <Button variant="contained" component={RouterLink} to="/">Browse products</Button>
      </Container>
    );
  }

  // Form kontrolü tarayıcıda (hızlı geri bildirim); aynı kurallar backend'de de var (güvenlik)
  function validate() {
    const e = {};
    if (address.trim().length < 10) e.address = "Enter your full shipping address (at least 10 characters).";
    if (!/^[0-9+()\-\s]{10,20}$/.test(phone.trim())) e.phone = "Enter a valid phone number.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleCheckout(e) {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const order = await placeOrder({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, color: i.color, size: i.size })),
        shippingAddress: address.trim(),
        phone: phone.trim(),
      });
      clearCart();
      notify(`Order #${order.id} placed`);
      navigate("/orders", { state: { newOrderId: order.id } });
    } catch (err) {
      // Örn. 409: "Insufficient stock for ..." → sepet korunur, kullanıcı adedi düzeltir
      setSubmitError(apiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Your cart</Typography>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" }, gap: 3, alignItems: "start" }}>
        {/* Sol: sepet satırları */}
        <Paper variant="outlined">
          {items.map((item, index) => (
            <Box key={item.key}>
              {index > 0 && <Divider />}
              <Stack direction="row" spacing={2} sx={{ p: 2, alignItems: "center" }}>
                <Box component={RouterLink} to={`/products/${item.productId}`}
                     sx={{ width: 88, flexShrink: 0, borderRadius: 2, overflow: "hidden" }}>
                  <ProductImage src={item.imageUrl} category={item.category} alt={item.name} height={88} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography component={RouterLink} to={`/products/${item.productId}`}
                              sx={{ fontWeight: 600, color: "inherit", textDecoration: "none" }}>
                    {item.name}
                  </Typography>
                  {item.color && (
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                      <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: swatchColor(item.color),
                                 boxShadow: "inset 0 0 0 1px rgba(0,0,0,.2)" }} />
                      <Typography variant="body2">{item.color}</Typography>
                    </Stack>
                  )}
                  {item.size && <Typography variant="body2">Size {item.size}</Typography>}
                  <Typography variant="body2" color="text.secondary">{formatPrice(item.price)} each</Typography>
                  <Box sx={{ mt: 1 }}>
                    {/* Üst sınır: stok − aynı ürünün diğer renk/numaralarının sepetteki adedi */}
                    <QuantityPicker size="small" value={item.quantity}
                                    max={item.stock - quantityOf(item.productId, item.key)}
                                    onChange={(q) => setQuantity(item.key, q)} />
                  </Box>
                </Box>
                <Stack sx={{ alignItems: "flex-end" }}>
                  <Typography sx={{ fontWeight: 700 }}>{formatPrice(Number(item.price) * item.quantity)}</Typography>
                  <IconButton aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.key)}>
                    <DeleteOutlineIcon />
                  </IconButton>
                </Stack>
              </Stack>
            </Box>
          ))}
        </Paper>

        {/* Sağ: özet + teslimat formu */}
        <Paper variant="outlined" sx={{ p: 3, position: { md: "sticky" }, top: { md: 88 } }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Order summary</Typography>
          <Stack direction="row" sx={{ justifyContent: "space-between", mt: 2 }}>
            <Typography color="text.secondary">Subtotal</Typography>
            <Typography>{formatPrice(total)}</Typography>
          </Stack>
          <Stack direction="row" sx={{ justifyContent: "space-between", mt: 1 }}>
            <Typography color="text.secondary">Shipping</Typography>
            <Typography color="primary">Free</Typography>
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Stack direction="row" sx={{ justifyContent: "space-between", mb: 2 }}>
            <Typography sx={{ fontWeight: 700 }}>Total</Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>{formatPrice(total)}</Typography>
          </Stack>

          {user ? (
            <Box component="form" onSubmit={handleCheckout} noValidate>
              <TextField
                label="Shipping address" fullWidth multiline minRows={2} margin="dense"
                placeholder="Street, building no, district, city" autoComplete="street-address"
                value={address} onChange={(e) => setAddress(e.target.value)}
                error={!!errors.address} helperText={errors.address}
              />
              <TextField
                label="Phone" fullWidth margin="dense" type="tel" autoComplete="tel"
                placeholder="+90 555 123 45 67"
                value={phone} onChange={(e) => setPhone(e.target.value)}
                error={!!errors.phone} helperText={errors.phone}
              />
              {submitError && <Alert severity="error" sx={{ mt: 1 }}>{submitError}</Alert>}
              <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 2 }} disabled={submitting}>
                {submitting ? "Placing order..." : "Place order"}
              </Button>
            </Box>
          ) : (
            <Button variant="contained" size="large" fullWidth component={RouterLink}
                    to="/login" state={{ from: location }}>
              Sign in to check out
            </Button>
          )}
        </Paper>
      </Box>
    </Container>
  );
}
