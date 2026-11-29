import { monthlyAmount } from "./billing.js";
import { totalsByCurrency } from "./analytics.js";

export function generateInsights(items) {
  if (!items.length) return ["Add subscriptions to receive spending insights."];

  const byCurrency = totalsByCurrency(items);
  const summaries = Object.entries(byCurrency)
    .map(([currency, total]) => `${total.toFixed(2)} ${currency}/month`)
    .join(" · ");

  const highest = [...items].sort((a, b) => {
    if (a.currency !== b.currency) return 0;
    return monthlyAmount(b) - monthlyAmount(a);
  })[0];

  const categories = new Set(items.map(item => item.category || "Other"));
  const currencyNote = new Set(items.map(item => item.currency)).size > 1
    ? " Totals are separated by currency and are not converted."
    : "";

  return [
    `Estimated monthly spending: ${summaries}.${currencyNote}`,
    `Highest monthly-cost service within its currency: ${highest.name} (${monthlyAmount(highest).toFixed(2)} ${highest.currency}).`,
    `You currently use ${categories.size} subscription categories.`,
    items.length > 5
      ? "You have more than five subscriptions. Consider reviewing services you no longer use."
      : "Keep reviewing your subscriptions regularly to avoid unwanted renewals."
  ];
}
