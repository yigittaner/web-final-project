// Giriş ve kayıt sayfası: üstteki sekmeyle iki form arasında geçiş yapılır.
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  Alert, Box, Button, Container, Paper, Tab, Tabs, TextField, Typography,
} from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { authErrorMessage } from "../utils/authErrors";

export default function Login() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [tab, setTab] = useState(0); // 0 = Giriş, 1 = Kayıt
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Korumalı bir sayfadan yönlendirildiyse girişten sonra oraya geri dön
  const from = location.state?.from?.pathname || "/";

  // Zaten giriş yapmışsa bu sayfada durmasın
  if (user) return <Navigate to={from} replace />;

  const isRegister = tab === 1;

  async function handleSubmit(e) {
    e.preventDefault(); // Formun sayfayı yenilemesini engelle
    setError("");

    if (isRegister && password !== password2) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) await register(email, password);
      else await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        {/* Marka amblemi: giriş sayfası da sitenin geri kalanıyla aynı kimlikte görünsün */}
        <Box component="img" src="/logo-mark.png" alt="TNR Camping"
             sx={{ width: 64, height: 64, borderRadius: "50%", display: "block", mx: "auto", mb: 1.5 }} />
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 700, textAlign: "center" }}>
          {isRegister ? "Create an account" : "Welcome back"}
        </Typography>

        <Tabs
          value={tab}
          onChange={(_, v) => { setTab(v); setError(""); }}
          variant="fullWidth"
          sx={{ mb: 3 }}
        >
          <Tab label="Sign in" />
          <Tab label="Sign up" />
        </Tabs>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="Email" type="email" fullWidth required margin="normal"
            autoComplete="email" autoFocus
            value={email} onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            label="Password" type="password" fullWidth required margin="normal"
            autoComplete={isRegister ? "new-password" : "current-password"}
            helperText={isRegister ? "At least 6 characters" : " "}
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
          {isRegister && (
            <TextField
              label="Confirm password" type="password" fullWidth required margin="normal"
              autoComplete="new-password"
              value={password2} onChange={(e) => setPassword2(e.target.value)}
            />
          )}
          <Button
            type="submit" variant="contained" fullWidth size="large"
            sx={{ mt: 2 }} disabled={submitting}
          >
            {submitting ? "Please wait..." : isRegister ? "Sign up" : "Sign in"}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
