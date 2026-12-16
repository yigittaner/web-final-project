// Ekranda gösterilen sayı/tarih biçimleri tek yerde.

// ₺2,499.90 — site İngilizce olduğu için "en-US" sayı biçimi, para birimi Türk lirası.
// narrowSymbol: "TRY 2,499.90" yerine "₺2,499.90" yazar.
const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "TRY",
  currencyDisplay: "narrowSymbol",
});

export function formatPrice(value) {
  return priceFormatter.format(Number(value));
}

// "Dec 18, 2026, 14:05"
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatDate(isoString) {
  return dateFormatter.format(new Date(isoString));
}
