import { loadData, saveData } from "./storage/storage.js";

function loadCurrency() {
  try {
    const saved = localStorage.getItem("sgCurrency") || "USD";
    return saved;
  } catch {
    return "USD";
  }
}

export const state = {
  subscriptions: loadData(),
  currency: loadCurrency(),
  page: "dashboard",
  calendarDate: new Date()
};

export function persist() {
  return saveData(state.subscriptions);
}
