// "My orders" (/orders): kullanıcının geçmiş siparişleri, en yeni üstte, tarihleriyle.
// Sipariş verildikten sonra buraya gelinir; yeni sipariş vurgulanır.
import { useEffect, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import {
  Alert, Box, Button, Chip, Container, Divider, Paper, Skeleton, Stack, Typography,
} from "@mui/material";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { getMyOrders } from "../services/orderService";
import { formatDate, formatPrice } from "../utils/format";
import { apiErrorMessage } from "../utils/apiError";

export default function Orders() {
  const location = useLocation();
  const newOrderId = location.state?.newOrderId; // Sepetten yeni geldiyse

  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyOrders().then(setOrders).catch((err) => setError(apiErrorMessage(err)));
  }, []);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>My orders</Typography>

      {newOrderId && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Thanks! Your order #{newOrderId} has been placed.
        </Alert>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {!orders && !error && <Skeleton variant="rounded" height={160} />}

      {orders?.length === 0 && (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <ReceiptLongOutlinedIcon sx={{ fontSize: 56, color: "text.secondary" }} />
          <Typography variant="h6" sx={{ mt: 1 }}>No orders yet</Typography>
          <Button variant="contained" component={RouterLink} to="/" sx={{ mt: 2 }}>Start shopping</Button>
        </Box>
      )}

      <Stack spacing={2}>
        {orders?.map((order) => (
          <Paper
            key={order.id} variant="outlined"
            sx={{ p: 2.5, borderColor: order.id === newOrderId ? "primary.main" : "divider",
                  borderWidth: order.id === newOrderId ? 2 : 1 }}
          >
            {/* Başlık: sipariş no + tarih | toplam */}
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 1 }}>
              <Box>
                <Typography sx={{ fontWeight: 700 }}>Order #{order.id}</Typography>
                <Typography variant="body2" color="text.secondary">{formatDate(order.orderDate)}</Typography>
              </Box>
              <Box sx={{ textAlign: "right" }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>{formatPrice(order.totalPrice)}</Typography>
                <Chip label={`${order.items.length} item${order.items.length > 1 ? "s" : ""}`} size="small" />
              </Box>
            </Stack>

            <Divider sx={{ my: 1.5 }} />

            {order.items.map((item) => (
              <Stack key={`${item.productId}|${item.color ?? ""}|${item.size ?? ""}`} direction="row" sx={{ justifyContent: "space-between", py: 0.5 }}>
                <Typography variant="body2">
                  <Box component={RouterLink} to={`/products/${item.productId}`} sx={{ color: "inherit" }}>
                    {item.productName}
                  </Box>
                  {(item.color || item.size) && (
                    <Box component="span" sx={{ color: "text.secondary" }}>
                      {" "}({[item.color, item.size && `size ${item.size}`].filter(Boolean).join(", ")})
                    </Box>
                  )}
                  {" "}× {item.quantity}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatPrice(item.unitPrice)} each · {formatPrice(item.lineTotal)}
                </Typography>
              </Stack>
            ))}

            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              Ship to: {order.shippingAddress} · {order.phone}
            </Typography>
          </Paper>
        ))}
      </Stack>
    </Container>
  );
}
