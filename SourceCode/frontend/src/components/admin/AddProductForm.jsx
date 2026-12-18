// Admin → "Add product" sekmesi: yeni ürün formu.
// Kurallar backend'deki ProductRequest ile aynı; tarayıcıda kontrol hızlı geri bildirim için,
// asıl kontrol backend'de (@Valid). Backend bir alanı reddederse hata o alanın altında görünür.
import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert, Box, Button, Chip, InputAdornment, MenuItem, Paper, Stack, TextField, Typography,
} from "@mui/material";
import ProductImage from "../ProductImage";
import { createProduct } from "../../services/adminService";
import { useNotify } from "../../context/NotificationContext";
import { CATEGORIES } from "../../utils/categories";
import { apiErrorMessage } from "../../utils/apiError";
import { formatPrice } from "../../utils/format";

const EMPTY = {
  name: "", brand: "", category: "", price: "", stock: "",
  imageUrl: "", description: "", colors: "", sizes: "",
};

// "Blue, Black , ,Red" → ["Blue", "Black", "Red"]
function splitList(text) {
  return text.split(",").map((s) => s.trim()).filter(Boolean);
}

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = "Product name is required";
  if (!f.category) e.category = "Choose a category";
  const price = Number(f.price);
  if (f.price === "" || !(price > 0)) e.price = "Price must be greater than 0";
  else if (!/^\d{1,8}(\.\d{1,2})?$/.test(f.price)) e.price = "Use at most 2 decimals (e.g. 1299.90)";
  if (f.stock === "" || !Number.isInteger(Number(f.stock)) || Number(f.stock) < 0) {
    e.stock = "Stock must be a whole number, 0 or more";
  }
  if (f.description.length > 2000) e.description = "At most 2000 characters";
  return e;
}

export default function AddProductForm({ onCreated }) {
  const notify = useNotify();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(null); // Son eklenen ürün: "View product" linki için

  // Tek bir değişiklik fonksiyonu: input'un name'i hangi alanı güncelleyeceğini söyler
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSaving(true);
    try {
      const product = await createProduct({
        name: form.name.trim(),
        brand: form.brand.trim() || null,
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        imageUrl: form.imageUrl.trim() || null,
        description: form.description.trim() || null,
        colors: splitList(form.colors),
        sizes: splitList(form.sizes),
      });
      notify(`${product.name} added`);
      setCreated(product);
      setForm(EMPTY);
      onCreated?.(product);
    } catch (err) {
      // Backend alan hatası döndüyse (400 + fieldErrors) ilgili alanların altına yaz
      const fieldErrors = err.response?.data?.fieldErrors;
      if (fieldErrors) setErrors(fieldErrors);
      setSubmitError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const colors = splitList(form.colors);
  const sizes = splitList(form.sizes);

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate
         sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" }, gap: 3, alignItems: "start" }}>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack spacing={2}>
          <TextField label="Product name" name="name" required value={form.name} onChange={handleChange}
                     error={!!errors.name} helperText={errors.name} />

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField label="Brand" name="brand" fullWidth value={form.brand} onChange={handleChange} />
            <TextField select label="Category" name="category" required fullWidth
                       value={form.category} onChange={handleChange}
                       error={!!errors.category} helperText={errors.category}>
              {CATEGORIES.map(({ value, label }) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
            </TextField>
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField label="Price" name="price" required fullWidth type="number"
                       value={form.price} onChange={handleChange}
                       error={!!errors.price} helperText={errors.price}
                       slotProps={{
                         input: { startAdornment: <InputAdornment position="start">₺</InputAdornment> },
                         htmlInput: { min: 0, step: "0.01" },
                       }} />
            <TextField label="Stock" name="stock" required fullWidth type="number"
                       value={form.stock} onChange={handleChange}
                       error={!!errors.stock} helperText={errors.stock}
                       slotProps={{ htmlInput: { min: 0, step: 1 } }} />
          </Stack>

          <TextField label="Description" name="description" multiline minRows={3}
                     value={form.description} onChange={handleChange}
                     error={!!errors.description} helperText={errors.description || `${form.description.length}/2000`} />

          <TextField label="Image URL" name="imageUrl" value={form.imageUrl} onChange={handleChange}
                     placeholder="/images/tent.jpg or https://..."
                     error={!!errors.imageUrl}
                     helperText={errors.imageUrl || "A file in frontend/public/images (e.g. /images/tent.jpg) or a full web address"} />

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField label="Colors (optional)" name="colors" fullWidth value={form.colors} onChange={handleChange}
                       placeholder="Blue, Black, Red" helperText="Separate with commas" />
            <TextField label="Sizes (optional)" name="sizes" fullWidth value={form.sizes} onChange={handleChange}
                       placeholder="40, 41, 42" helperText="Separate with commas" />
          </Stack>

          {submitError && <Alert severity="error">{submitError}</Alert>}
          {created && !submitError && (
            <Alert severity="success" action={
              <Button component={RouterLink} to={`/products/${created.id}`} size="small">View product</Button>
            }>
              {created.name} is now in the shop.
            </Alert>
          )}

          <Box>
            <Button type="submit" variant="contained" size="large" disabled={saving}>
              {saving ? "Saving..." : "Add product"}
            </Button>
          </Box>
        </Stack>
      </Paper>

      {/* Sağ: canlı önizleme — admin ürünün vitrinde nasıl görüneceğini kaydetmeden görür */}
      <Paper variant="outlined" sx={{ overflow: "hidden" }}>
        <ProductImage key={form.imageUrl} src={form.imageUrl.trim() || null}
                      category={form.category || "CAMPING"} alt="Preview" height={200} />
        <Box sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary">Preview</Typography>
          <Typography sx={{ fontWeight: 600 }}>{form.name || "Product name"}</Typography>
          <Typography color="primary" sx={{ fontWeight: 700 }}>
            {formatPrice(Number(form.price) || 0)}
          </Typography>
          <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: "wrap", mt: 1 }}>
            {colors.map((c) => <Chip key={`c-${c}`} label={c} size="small" variant="outlined" />)}
            {sizes.map((s) => <Chip key={`s-${s}`} label={s} size="small" />)}
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
