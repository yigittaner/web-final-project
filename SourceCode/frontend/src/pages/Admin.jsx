// Admin paneli (/admin): dört sekme — ürün ekle, stok güncelle, mesajlar (cevapsız soru sayacıyla), siparişler.
// Sayfaya sadece admin girebilir (RequireAdmin); asıl koruma backend'de (/api/admin/** → ADMIN).
// Açık sekme adreste tutulur (/admin?tab=stock): sayfa yenilenince aynı sekmede kalınır.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Badge, Box, Container, Paper, Tab, Tabs, Typography } from "@mui/material";
import AddBoxOutlinedIcon from "@mui/icons-material/AddBoxOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import AddProductForm from "../components/admin/AddProductForm";
import StockManager from "../components/admin/StockManager";
import QuestionsInbox from "../components/admin/QuestionsInbox";
import OrdersList from "../components/admin/OrdersList";
import { getUnansweredCount } from "../services/adminService";
import { useAuth } from "../context/AuthContext";

const TABS = ["add", "stock", "messages", "orders"];

export default function Admin() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = TABS.includes(searchParams.get("tab")) ? searchParams.get("tab") : "add";

  const [unanswered, setUnanswered] = useState(0);
  // Yeni ürün eklenince stok tablosu yeniden yüklensin diye artan sayaç
  const [productsVersion, setProductsVersion] = useState(0);

  // Sayaç sayfa açılınca bir kez çekilir; sonra her cevapta yerelde azaltılır (tekrar istek atmaya gerek yok)
  useEffect(() => {
    getUnansweredCount().then(setUnanswered).catch(() => {});
  }, []);

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>Admin panel</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Signed in as {user?.email}</Typography>

      <Paper variant="outlined" sx={{ mb: 3 }}>
        <Tabs
          value={tab} onChange={(_, v) => setSearchParams({ tab: v })}
          variant="scrollable" allowScrollButtonsMobile
        >
          <Tab value="add" label="Add product" icon={<AddBoxOutlinedIcon />} iconPosition="start" />
          <Tab value="stock" label="Update stock" icon={<Inventory2OutlinedIcon />} iconPosition="start" />
          <Tab
            value="messages" iconPosition="start"
            icon={<ForumOutlinedIcon />}
            label={
              // Cevapsız soru varsa sekmenin yanında turuncu sayı
              <Badge badgeContent={unanswered} color="warning" sx={{ "& .MuiBadge-badge": { right: -14 } }}>
                Messages
              </Badge>
            }
            sx={{ pr: unanswered > 0 ? 4 : 2 }}
          />
          <Tab value="orders" label="Orders" icon={<ReceiptLongOutlinedIcon />} iconPosition="start" />
        </Tabs>
      </Paper>

      <Box>
        {tab === "add" && <AddProductForm onCreated={() => setProductsVersion((v) => v + 1)} />}
        {tab === "stock" && <StockManager refreshKey={productsVersion} />}
        {tab === "messages" && <QuestionsInbox onAnswered={() => setUnanswered((n) => Math.max(0, n - 1))} />}
        {tab === "orders" && <OrdersList />}
      </Box>
    </Container>
  );
}
