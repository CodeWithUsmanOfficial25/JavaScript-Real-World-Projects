import { state } from "../state.js";
import { totals } from "../modules/analytics.js";
import { money } from "../utils/currencyUtils.js";
import { upcoming } from "../modules/calendar.js";
import { renewalAlerts } from "../modules/notifications.js";
import { escapeHTML } from "../utils/htmlUtils.js";

export function renderDashboard() {
  const items = state.subscriptions;
  const monthly = totals(items, state.currency);
  const next = upcoming(items).slice(0, 4);
  const alerts = renewalAlerts(items);
  const otherCurrencies = [...new Set(items.map(item => item.currency).filter(currency => currency !== state.currency))];
  const currencyNote = otherCurrencies.length
    ? `Showing ${state.currency} only. Other currencies: ${otherCurrencies.join(", ")}.`
    : `Monthly equivalent in ${state.currency}.`;

  return `
  <div class="dashboard-welcome">
    <div><div class="eyebrow">YOUR FINANCIAL CONTROL CENTER</div><h1>Good to see you.</h1>
    <p>All your subscriptions, renewals and spending in one place.</p></div>
    <div class="welcome-mark">✳</div>
  </div>
  <div class="stat-grid">
    <div class="stat-card"><div class="stat-top">Active subscriptions <span class="stat-icon" style="color:var(--green)">◈</span></div><div class="stat-value">${items.length}</div><div class="stat-note">Services you're tracking</div></div>
    <div class="stat-card"><div class="stat-top">Monthly spending <span class="stat-icon" style="color:var(--blue)">↗</span></div><div class="stat-value">${money(monthly, state.currency)}</div><div class="stat-note">${escapeHTML(currencyNote)}</div></div>
    <div class="stat-card"><div class="stat-top">Annual projection <span class="stat-icon" style="color:var(--purple)">▥</span></div><div class="stat-value">${money(monthly * 12, state.currency)}</div><div class="stat-note">Based on current billing cycles</div></div>
    <div class="stat-card"><div class="stat-top">Renewals in 7 days <span class="stat-icon" style="color:var(--amber)">◷</span></div><div class="stat-value">${alerts.length}</div><div class="stat-note">Upcoming payment dates</div></div>
  </div>
  <div class="content-grid">
    <div class="card"><div class="card-heading"><div><h2>Spending overview</h2><p class="subtitle">Monthly equivalent · ${escapeHTML(state.currency)}</p></div><span class="pill">LIVE DATA</span></div>
    <div class="chart-wrap"><canvas id="spendingChart"></canvas></div></div>
    <div class="card"><div class="card-heading"><h2>Upcoming renewals</h2><button class="action-btn" data-page="calendar">View calendar →</button></div>
    ${next.length ? next.map(s => `<div class="subscription-row"><div class="service-icon">${escapeHTML(String(s.name || "?").charAt(0).toUpperCase())}</div><div class="row-info"><strong>${escapeHTML(s.name)}</strong><small>${escapeHTML(s.nextBilling)}</small></div><div class="row-price">${money(s.price, s.currency)}<small>${escapeHTML(s.cycle)}</small></div></div>`).join("") : `<div class="empty-state"><strong>No renewals yet</strong>Add a subscription to see upcoming payments.</div>`}</div>
  </div>
  <div class="card"><div class="card-heading"><h2>Recently added subscriptions</h2><button class="action-btn" data-page="subscriptions">Manage all →</button></div>
  ${items.length ? [...items].slice(-4).reverse().map(s => `<div class="subscription-row"><div class="service-icon">${escapeHTML(String(s.name || "?").charAt(0).toUpperCase())}</div><div class="row-info"><strong>${escapeHTML(s.name)}</strong><small>${escapeHTML(s.category)} · ${escapeHTML(s.cycle)}</small></div><div class="row-price">${money(s.price, s.currency)}<small>${escapeHTML(s.nextBilling)}</small></div></div>`).join("") : `<div class="empty-state"><strong>Your dashboard is ready</strong>Start by adding your first subscription.</div>`}
  </div>`;
}
