export function money(value, currency = "USD") {
  try { return new Intl.NumberFormat(undefined,{style:"currency",currency,maximumFractionDigits:2}).format(Number(value)||0); }
  catch { return `${currency} ${(Number(value)||0).toFixed(2)}`; }
}
export function convert(value, from, to) {
  if (from === to) return Number(value);
  return null;
}
