import { state } from "../state.js";
import { generateInsights } from "../modules/insights.js";
import { renewalAlerts } from "../modules/notifications.js";
import { escapeHTML } from "../utils/htmlUtils.js";

export function render() {
  const insights = generateInsights(state.subscriptions);
  const alerts = renewalAlerts(state.subscriptions);
  return `<div class="page-heading"><div><div class="eyebrow">SMART RECOMMENDATIONS</div><h1>Smart Insights</h1><p class="subtitle">Useful observations based on your subscription records.</p></div></div>
  <div class="insight-grid">${insights.map((text, index) => `<div class="insight-card"><div class="insight-symbol">${["✧", "◈", "▥", "↗"][index % 4]}</div><h3>${["Spending snapshot", "Highest-cost service", "Category overview", "A useful reminder"][index % 4]}</h3><p>${escapeHTML(text)}</p></div>`).join("")}
  <div class="insight-card"><div class="insight-symbol">◷</div><h3>Renewal watch</h3><p>${alerts.length ? `${alerts.length} subscription(s) renew within the next seven days. Check your payment calendar.` : "No subscriptions are due within the next seven days."}</p></div></div>
  <p class="form-hint section-gap">Insights are rule-based observations, not AI-generated financial advice.</p>`;
}
