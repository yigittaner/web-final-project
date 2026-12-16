// Renk seçici: her renk için yuvarlak kutucuk; seçili olan çerçeveli.
// Klavyeyle de kullanılabilir (radiogroup): Tab ile gelinir, Enter/Space ile seçilir.
import { Box, ButtonBase, Stack, Tooltip, Typography } from "@mui/material";
import { swatchColor } from "../utils/colors";

export default function ColorPicker({ colors, value, onChange, error }) {
  return (
    <Box>
      <Typography variant="body2" sx={{ mb: 1 }}>
        Color: <b>{value ?? "—"}</b>
        {error && <Typography component="span" variant="body2" color="error"> · {error}</Typography>}
      </Typography>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }} role="radiogroup" aria-label="Color">
        {colors.map((c) => {
          const selected = c === value;
          return (
            <Tooltip key={c} title={c}>
              <ButtonBase
                role="radio" aria-checked={selected} aria-label={c}
                onClick={() => onChange(c)}
                sx={{
                  width: 34, height: 34, borderRadius: "50%",
                  // İçte renk, dışta boşluk + çerçeve: seçili renk açıkça belli olsun
                  border: 2, borderColor: selected ? "primary.main" : "transparent",
                  p: "3px", backgroundClip: "content-box", bgcolor: swatchColor(c),
                  boxShadow: "inset 0 0 0 1px rgba(0,0,0,.15)", // Beyaz renk zeminde kaybolmasın
                }}
              />
            </Tooltip>
          );
        })}
      </Stack>
    </Box>
  );
}

// Kartlarda küçük renk noktaları: ilk birkaç renk + "+N"
export function ColorDots({ colors, max = 5 }) {
  if (!colors?.length) return null;
  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", mt: 0.75 }} aria-label={`${colors.length} colors`}>
      {colors.slice(0, max).map((c) => (
        <Box key={c} title={c} sx={{
          width: 12, height: 12, borderRadius: "50%", bgcolor: swatchColor(c),
          boxShadow: "inset 0 0 0 1px rgba(0,0,0,.2)",
        }} />
      ))}
      {colors.length > max && (
        <Typography variant="caption" color="text.secondary">+{colors.length - max}</Typography>
      )}
    </Stack>
  );
}
