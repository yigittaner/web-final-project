// Renk adı → ekranda gösterilecek renk kutucuğunun rengi.
// Backend renkleri sadece ad olarak tutar ("Forest Green"); kutucuk rengi bir görünüm detayı olduğu için burada.
const SWATCHES = {
  Black: "#1f1f1f",
  White: "#f5f5f5",
  Gray: "#8a8f95",
  Charcoal: "#3a3d42",
  Blue: "#1f5fbf",
  "Light Blue": "#8ec5f0",
  Navy: "#1d2a4d",
  "Petrol Blue": "#1f5468",
  Teal: "#1c7a7a",
  Mint: "#a8dcc6",
  Green: "#2fa84f",
  "Forest Green": "#1f5a3e",
  Olive: "#8a8f5c",
  Yellow: "#f2c318",
  Orange: "#f28a1e",
  Red: "#d93a2b",
  Pink: "#ef8fb5",
  Purple: "#7a3fb8",
  Lavender: "#c9c3ec",
};

// Bilinmeyen renk adı (ör. admin "Sand" ekledi) → nötr gri kutucuk; ad yine yazı olarak görünür
export function swatchColor(name) {
  return SWATCHES[name] ?? "#b0b5ba";
}
