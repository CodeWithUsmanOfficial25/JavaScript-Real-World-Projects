import { state } from "../state.js";
import { categoryTotals, totals, totalsByCurrency } from "../modules/analytics.js";
import { money } from "../utils/currencyUtils.js";
import { escapeHTML } from "../utils/htmlUtils.js";

export function render() {
  const data = categoryTotals(state.subscriptions, state.currency);
  const entries = Object.entries(data);
  const allCurrencies = totalsByCurrency(state.subscriptions);
  const colors = ["#20c997", "#5aa9ff", "#ffb86b", "#a78bfa", "#ff7373", "#55d6be", "#e6d66a"];
  const otherTotals = Object.entries(allCurrencies).filter(([currency]) => currency !== state.currency);
  return `<div class="page-heading"><div><div class="eyebrow">SPENDING PERFORMANCE</div><h1>Analytics</h1><p class="subtitle">Understand where your recurring money goes.</p></div></div>
  <div class="stat-grid">
    <div class="stat-card"><div class="stat-top">Monthly equivalent</div><div class="stat-value">${money(totals(state.subscriptions, state.currency), state.currency)}</div><div class="stat-note">${escapeHTML(state.currency)} subscriptions only</div></div>
    <div class="stat-card"><div class="stat-top">Categories</div><div class="stat-value">${entries.length}</div><div class="stat-note">In selected currency</div></div>
    <div class="stat-card"><div class="stat-top">Tracked services</div><div class="stat-value">${state.subscriptions.length}</div><div class="stat-note">All currency records</div></div>
    <div class="stat-card"><div class="stat-top">Annual projection</div><div class="stat-value">${money(totals(state.subscriptions, state.currency) * 12, state.currency)}</div><div class="stat-note">Estimated annual equivalent</div></div>
  </div>
  ${otherTotals.length ? `<div class="card"><h2>Other currency totals</h2>${otherTotals.map(([currency, amount]) => `<div class="subscription-row"><div class="row-info"><strong>${escapeHTML(currency)}</strong><small>Monthly equivalent · not converted</small></div><div class="row-price">${money(amount, currency)}</div></div>`).join("")}</div>` : ""}
  <div class="content-grid"><div class="card"><div class="card-heading"><h2>Category spending · ${escapeHTML(state.currency)}</h2></div><div class="chart-wrap"><canvas id="categoryChart"></canvas></div></div>
  <div class="card"><div class="card-heading"><h2>Category breakdown</h2></div>${entries.length ? entries.map(([name, value], i) => `<div class="subscription-row"><span class="legend-dot" style="background:${colors[i % colors.length]}"></span><div class="row-info"><strong>${escapeHTML(name)}</strong></div><div class="row-price">${money(value, state.currency)}<small>Monthly equivalent</small></div></div>`).join("") : `<div class="empty-state">No subscriptions in ${escapeHTML(state.currency)} yet.</div>`}</div></div>`;
}
