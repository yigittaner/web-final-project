// Admin → "Update stock" sekmesi: tüm ürünler bir tabloda; her satırda yeni stok girilip kaydedilir.
// Arama ve "sadece az/tükenen" filtresiyle admin önce ilgilenmesi gereken ürünleri bulur.
import { useEffect, useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert, Box, Button, Chip, FormControlLabel, InputAdornment, Paper, Skeleton, Stack, Switch,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ProductImage from "../ProductImage";
import { getProducts } from "../../services/productService";
import { updateStock } from "../../services/adminService";
import { useNotify } from "../../context/NotificationContext";
import { categoryInfo } from "../../utils/categories";
import { apiErrorMessage } from "../../utils/apiError";

// Stok durumuna göre renkli çip: 0 kırmızı, 1-3 turuncu (backend'in lowStock kuralı), fazlası yeşil
function StockChip({ product }) {
  if (product.stock === 0) return <Chip label="Out of stock" color="error" size="small" />;
  if (product.lowStock) return <Chip label={`${product.stock} left`} color="warning" size="small" />;
  return <Chip label={product.stock} color="success" size="small" variant="outlined" />;
}

export default function StockManager({ refreshKey }) {
  const notify = useNotify();
  const [products, setProducts] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [drafts, setDrafts] = useState({});   // { ürünId: "girilen yeni stok" } — kaydedilmemiş değerler
  const [savingId, setSavingId] = useState(null);
  const [search, setSearch] = useState("");
  const [onlyLow, setOnlyLow] = useState(false);

  // refreshKey değişince (ör. "Add product" sekmesinde ürün eklendi) liste yeniden çekilir
  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((err) => setLoadError(apiErrorMessage(err)));
  }, [refreshKey]);

  // Filtrelenmiş liste: önce stok azdan çoğa (ilgilenilmesi gerekenler üstte)
  const visible = useMemo(() => {
    if (!products) return [];
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => !q || p.name.toLowerCase().includes(q) || (p.brand ?? "").toLowerCase().includes(q))
      .filter((p) => !onlyLow || p.stock === 0 || p.lowStock)
      .sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name));
  }, [products, search, onlyLow]);

  async function handleSave(product) {
    const value = drafts[product.id];
    const stock = Number(value);
    if (value === "" || !Number.isInteger(stock) || stock < 0) {
      notify("Stock must be a whole number, 0 or more", "error");
      return;
    }
    setSavingId(product.id);
    try {
      const updated = await updateStock(product.id, stock);
      // Tablodaki satırı backend'in döndürdüğü güncel ürünle değiştir (lowStock da yeniden hesaplanmış olur)
      setProducts((list) => list.map((p) => (p.id === updated.id ? updated : p)));
      setDrafts((d) => {           // Bu ürünün kaydedilmemiş taslağını sil
        const rest = { ...d };
        delete rest[product.id];
        return rest;
      });
      notify(`${updated.name}: stock is now ${updated.stock}`);
    } catch (err) {
      notify(apiErrorMessage(err), "error");
    } finally {
      setSavingId(null);
    }
  }

  if (loadError) return <Alert severity="error">{loadError}</Alert>;
  if (!products) return <Skeleton variant="rounded" height={300} />;

  const lowCount = products.filter((p) => p.stock === 0 || p.lowStock).length;

  return (
    <Paper variant="outlined">
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ p: 2, alignItems: { sm: "center" } }}>
        <TextField
          size="small" placeholder="Search by name or brand" value={search}
          onChange={(e) => setSearch(e.target.value)} sx={{ flex: 1, maxWidth: 360 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> } }}
        />
        <FormControlLabel
          control={<Switch checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} />}
          label={`Low or out of stock only (${lowCount})`}
        />
      </Stack>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>Category</TableCell>
              <TableCell>Current</TableCell>
              <TableCell align="right">New stock</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.map((p) => {
              const draft = drafts[p.id];
              const changed = draft !== undefined && draft !== "" && Number(draft) !== p.stock;
              return (
                <TableRow key={p.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Box sx={{ width: 44, flexShrink: 0, borderRadius: 1, overflow: "hidden", border: 1, borderColor: "divider" }}>
                        <ProductImage src={p.imageUrl} category={p.category} alt={p.name} height={44} />
                      </Box>
                      <Box>
                        <Typography variant="body2" component={RouterLink} to={`/products/${p.id}`}
                                    sx={{ fontWeight: 600, color: "inherit", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}>
                          {p.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                          {p.brand}
                          {(p.colors.length > 0 || p.sizes.length > 0) && " · stock shared across options"}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>
                    {categoryInfo(p.category).label}
                  </TableCell>
                  <TableCell><StockChip product={p} /></TableCell>
                  <TableCell align="right">
                    {/* Enter tuşu da kaydeder: form içinde type="submit" buton */}
                    <Stack component="form" direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}
                           onSubmit={(e) => { e.preventDefault(); if (changed) handleSave(p); }}>
                      <TextField
                        size="small" type="number" value={draft ?? p.stock} sx={{ width: 90 }}
                        onChange={(e) => setDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
                        slotProps={{ htmlInput: { min: 0, step: 1, "aria-label": `New stock for ${p.name}` } }}
                      />
                      <Button type="submit" variant={changed ? "contained" : "outlined"}
                              disabled={!changed || savingId === p.id}>
                        {savingId === p.id ? "Saving" : "Save"}
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
            {visible.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4, color: "text.secondary" }}>
                  No products match your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
