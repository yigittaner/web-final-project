// − 2 + adet seçici. min/max dışına çıkılamaz (max = stok).
import { Box, IconButton, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";

export default function QuantityPicker({ value, onChange, min = 1, max, size = "medium" }) {
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", border: 1, borderColor: "divider", borderRadius: 2 }}>
      <IconButton size={size} aria-label="Decrease quantity"
                  disabled={value <= min} onClick={() => onChange(value - 1)}>
        <RemoveIcon fontSize="small" />
      </IconButton>
      <Typography sx={{ minWidth: 32, textAlign: "center", fontWeight: 600 }}>{value}</Typography>
      <IconButton size={size} aria-label="Increase quantity"
                  disabled={value >= max} onClick={() => onChange(value + 1)}>
        <AddIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
