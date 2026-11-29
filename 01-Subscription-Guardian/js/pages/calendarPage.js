import { state } from "../state.js";
import { upcoming } from "../modules/calendar.js";
import { money } from "../utils/currencyUtils.js";
import { escapeHTML } from "../utils/htmlUtils.js";

export function render() {
  const date = state.calendarDate;
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const renewals = upcoming(state.subscriptions);
  let cells = "";

  for (let i = 0; i < firstDay; i++) cells += `<div class="calendar-day"></div>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const matching = renewals.filter(item => item.nextBilling === key);
    const today = new Date().toDateString() === new Date(year, month, day).toDateString();
    cells += `<div class="calendar-day ${matching.length ? "has-payment" : ""} ${today ? "today" : ""}">
      <strong>${day}</strong>${matching.length ? `<div style="color:var(--green);font-size:9px;margin-top:8px">${matching.length} payment${matching.length > 1 ? "s" : ""}</div>` : ""}
    </div>`;
  }

  return `<div class="page-heading"><div><div class="eyebrow">BILLING SCHEDULE</div><h1>Payment Calendar</h1><p class="subtitle">See when your subscriptions renew.</p></div>
  <div class="month-controls"><button id="prevMonth" type="button" aria-label="Previous month">←</button><strong>${date.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</strong><button id="nextMonth" type="button" aria-label="Next month">→</button></div></div>
  <div class="card"><div class="calendar-grid">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => `<div class="weekday">${day}</div>`).join("")}${cells}</div></div>
  <div class="card section-gap"><div class="card-heading"><h2>Upcoming payments</h2></div>
  ${renewals.length ? renewals.map(item => `<div class="subscription-row"><div class="service-icon">${escapeHTML(String(item.name || "?").charAt(0))}</div><div class="row-info"><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.nextBilling)}</small></div><div class="row-price">${money(item.price, item.currency)}</div></div>`).join("") : `<div class="empty-state">No upcoming payments to display.</div>`}</div>`;
}
