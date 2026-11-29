import { currencies } from "../modules/currency.js";

const categories = ["Entertainment", "Software", "Music", "Cloud Storage", "Education", "Fitness", "Other"];
const cycles = ["Monthly", "Yearly", "Weekly", "Quarterly"];

export function validSubscription(item) {
  const name = String(item?.name ?? "").trim();
  const price = Number(item?.price);
  const date = String(item?.nextBilling ?? "");
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    (() => {
      const [y, m, d] = date.split("-").map(Number);
      const parsed = new Date(y, m - 1, d);
      return parsed.getFullYear() === y && parsed.getMonth() === m - 1 && parsed.getDate() === d;
    })();

  return name.length > 0 &&
    name.length <= 80 &&
    Number.isFinite(price) &&
    price > 0 &&
    price <= 100000000 &&
    currencies.includes(item.currency) &&
    cycles.includes(item.cycle) &&
    categories.includes(item.category) &&
    validDate;
}
