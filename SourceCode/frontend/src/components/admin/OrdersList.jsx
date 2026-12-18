// Admin → "Orders" sekmesi: müşterilerden gelen bütün siparişler, en yeni üstte.
// Üstte kısa özet (sipariş sayısı, ciro, satılan ürün), altta e-posta ya da sipariş no ile arama.
import { useEffect, useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert, Box, Chip, Divider, InputAdornment, Paper, Skeleton, Stack, TextField, Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { getAllOrders } from "../../services/adminService";
import { formatDate, formatPrice } from "../../utils/format";
import { apiErrorMessage } from "../../utils/apiError";

function Stat({ label, value }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, flex: 1, minWidth: 150 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>{value}</Typography>
    </Paper>
  );
}

export default function OrdersList() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    getAllOrders().then(setOrders).catch((err) => setError(apiErrorMessage(err)));
  }, []);

  // "#12" ya da "12" → sipariş no; diğer her şey → e-postada arar
  const visible = useMemo(() => {
    if (!orders) return [];
    const q = search.trim().toLowerCase().replace(/^#/, "");
    if (!q) return orders;
    return orders.filter((o) => String(o.id) === q || (o.customerEmail ?? "").toLowerCase().includes(q));
  }, [orders, search]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!orders) return <Skeleton variant="rounded" height={240} />;

  if (orders.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 8 }}>
        <ReceiptLongOutlinedIcon sx={{ fontSize: 56, color: "text.secondary" }} />
        <Typography variant="h6" sx={{ mt: 1 }}>No orders yet</Typography>
        <Typography color="text.secondary">Orders from customers will show up here.</Typography>
      </Box>
    );
  }

  const revenue = orders.reduce((sum, o) => sum + Number(o.totalPrice), 0);
  const unitsSold = orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: "wrap" }}>
        <Stat label="Orders" value={orders.length} />
        <Stat label="Revenue" value={formatPrice(revenue)} />
        <Stat label="Items sold" value={unitsSold} />
      </Stack>

      <TextField
        size="small" placeholder="Search by customer email or order #" value={search}
        onChange={(e) => setSearch(e.target.value)} sx={{ maxWidth: 380 }}
        slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> } }}
      />

      {visible.length === 0 && (
        <Typography color="text.secondary" sx={{ py: 3 }}>No orders match “{search}”.</Typography>
      )}

      {visible.map((order) => (
        <Paper key={order.id} variant="outlined" sx={{ p: 2.5 }}>
          {/* Başlık: sipariş no, müşteri, tarih | toplam */}
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 1 }}>
            <Box>
              <Typography sx={{ fontWeight: 700 }}>Order #{order.id}</Typography>
              <Typography variant="body2">{order.customerEmail}</Typography>
              <Typography variant="body2" color="text.secondary">{formatDate(order.orderDate)}</Typography>
            </Box>
            <Box sx={{ textAlign: "right" }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>{formatPrice(order.totalPrice)}</Typography>
              <Chip label={`${order.items.length} item${order.items.length > 1 ? "s" : ""}`} size="small" />
            </Box>
          </Stack>

          <Divider sx={{ my: 1.5 }} />

          {order.items.map((item) => (
            <Stack key={`${item.productId}|${item.color ?? ""}|${item.size ?? ""}`} direction="row"
                   sx={{ justifyContent: "space-between", py: 0.5, gap: 2 }}>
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
              <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                {formatPrice(item.lineTotal)}
              </Typography>
            </Stack>
          ))}

          {/* Kargolamak için gereken bilgi */}
          <Box sx={{ mt: 1.5, p: 1.5, bgcolor: "background.default", borderRadius: 2 }}>
            <Typography variant="body2"><b>Ship to:</b> {order.shippingAddress}</Typography>
            <Typography variant="body2"><b>Phone:</b> {order.phone}</Typography>
          </Box>
        </Paper>
      ))}
    </Stack>
  );
}
