// Üst menü: logo, admin linki (sadece admin görür), giriş/çıkış butonu
import { AppBar, Box, Button, Chip, Toolbar, Typography } from "@mui/material";
import TerrainIcon from "@mui/icons-material/Terrain";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <AppBar position="sticky" elevation={1}>
      <Toolbar>
        <TerrainIcon sx={{ mr: 1 }} />
        <Typography
          variant="h6" component={RouterLink} to="/"
          sx={{ color: "inherit", textDecoration: "none", fontWeight: 700, flexGrow: 1 }}
        >
          Outdoor Store
        </Typography>

        {isAdmin && (
          <Button color="inherit" component={RouterLink} to="/admin">Admin Paneli</Button>
        )}

        {user ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, ml: 1 }}>
            <Chip
              label={user.email} size="small"
              sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "inherit", display: { xs: "none", sm: "flex" } }}
            />
            <Button color="inherit" onClick={handleLogout}>Çıkış</Button>
          </Box>
        ) : (
          <Button color="inherit" component={RouterLink} to="/login">Giriş Yap</Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
