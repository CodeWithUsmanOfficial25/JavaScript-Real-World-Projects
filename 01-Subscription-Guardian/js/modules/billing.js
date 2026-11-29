export function monthlyAmount(subscription) {
  const amount = Number(subscription?.price);
  if (!Number.isFinite(amount) || amount < 0) return 0;
  switch (subscription?.cycle) {
    case "Yearly": return amount / 12;
    case "Weekly": return amount * 52 / 12;
    case "Quarterly": return amount / 3;
    case "Monthly":
    default: return amount;
  }
}

export function annualAmount(subscription) {
  return monthlyAmount(subscription) * 12;
}
