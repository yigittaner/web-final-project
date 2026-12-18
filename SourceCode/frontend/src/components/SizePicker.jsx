// Numara seçici: her numara bir kutu; seçili olan dolu (ToggleButtonGroup "exclusive" = tek seçim).
import { Box, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";

export default function SizePicker({ sizes, value, onChange, error }) {
  return (
    <Box>
      <Typography variant="body2" sx={{ mb: 1 }}>
        Size: <b>{value ?? "—"}</b>
        {error && <Typography component="span" variant="body2" color="error"> · {error}</Typography>}
      </Typography>
      <ToggleButtonGroup
        exclusive value={value} aria-label="Size"
        // Seçili numaraya tekrar tıklanınca MUI null gönderir; seçimi kaldırmak yerine aynı kalsın
        onChange={(_, v) => { if (v !== null) onChange(v); }}
        sx={{ flexWrap: "wrap", gap: 1 }}
      >
        {sizes.map((s) => (
          <ToggleButton
            key={s} value={s} aria-label={`Size ${s}`}
            sx={{
              minWidth: 48, fontWeight: 600,
              // Grup içinde butonlar birbirine yapışık durmasın: her biri ayrı, yuvarlak köşeli kutu
              border: 1, borderColor: "divider", "&&": { borderRadius: 2, ml: 0 },
              "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "primary.main", color: "#fff" },
            }}
          >
            {s}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
