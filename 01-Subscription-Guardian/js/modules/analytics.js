import { monthlyAmount } from "./billing.js";

export function totals(items, currency) {
  return items
    .filter(item => !currency || item.currency === currency)
    .reduce((sum, item) => sum + monthlyAmount(item), 0);
}

export function totalsByCurrency(items) {
  return items.reduce((result, item) => {
    const currency = item.currency || "USD";
    result[currency] = (result[currency] || 0) + monthlyAmount(item);
    return result;
  }, {});
}

export function categoryTotals(items, currency) {
  return items
    .filter(item => !currency || item.currency === currency)
    .reduce((result, item) => {
      const category = item.category || "Other";
      result[category] = (result[category] || 0) + monthlyAmount(item);
      return result;
    }, {});
}
