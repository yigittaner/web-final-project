// Üst menü: logo, Shop, My orders (giriş yapınca), Admin (sadece admin), sepet ikonu + adet, giriş/çıkış
import { AppBar, Badge, Box, Button, Chip, IconButton, Toolbar, Tooltip, Typography } from "@mui/material";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { brand } from "../theme";

export default function Header() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <AppBar position="sticky" elevation={1}>
      <Toolbar sx={{ gap: 0.5 }}>
        {/* Logo + isim: tıklanınca ana sayfaya döner */}
        <Box
          component={RouterLink} to="/"
          sx={{ display: "flex", alignItems: "center", gap: 1.25, color: "inherit", textDecoration: "none", flexGrow: 1 }}
        >
          <Box component="img" src="/logo-mark.png" alt="" sx={{ width: 40, height: 40, borderRadius: "50%" }} />
          <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 1 }}>
            TNR <Box component="span" sx={{ fontWeight: 500, color: brand.slate }}>Camping</Box>
          </Typography>
        </Box>

        <Button color="inherit" component={RouterLink} to="/" sx={{ display: { xs: "none", sm: "inline-flex" } }}>
          Shop
        </Button>
        {user && <Button color="inherit" component={RouterLink} to="/orders">My orders</Button>}
        {isAdmin && <Button color="inherit" component={RouterLink} to="/admin">Admin</Button>}

        {/* Sepet: üstündeki sayı toplam ürün adedi */}
        <Tooltip title="Cart">
          <IconButton color="inherit" component={RouterLink} to="/cart" aria-label={`Cart, ${count} items`}>
            <Badge badgeContent={count} color="warning">
              <ShoppingCartOutlinedIcon />
            </Badge>
          </IconButton>
        </Tooltip>

        {user ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, ml: 1 }}>
            <Chip
              label={user.email} size="small"
              sx={{ bgcolor: "rgba(255,255,255,0.12)", color: "inherit", display: { xs: "none", md: "flex" } }}
            />
            <Button color="inherit" onClick={handleLogout}>Log out</Button>
          </Box>
        ) : (
          <Button color="inherit" variant="outlined" component={RouterLink} to="/login" sx={{ ml: 1 }}>
            Sign in
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
