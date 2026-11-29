import { money } from "../utils/currencyUtils.js";
import { escapeHTML } from "../utils/htmlUtils.js";

export function renderSubscriptionCards(items) {
  if (!items.length) return `<div class="card empty-state"><strong>No subscriptions found</strong>Add a service to start tracking your spending.</div>`;
  return `<div class="subscription-grid">${items.map(s => {
    const name = escapeHTML(s.name);
    const category = escapeHTML(s.category || "Other");
    const cycle = escapeHTML(s.cycle || "Monthly");
    const date = escapeHTML(s.nextBilling || "");
    const id = escapeHTML(s.id || "");
    return `<article class="subscription-card">
      <div class="subscription-card-top"><div class="service-icon">${escapeHTML(name.charAt(0).toUpperCase())}</div><span class="pill">${category}</span></div>
      <h3>${name}</h3><p>${cycle} billing · Next: ${date}</p>
      <div class="subscription-card-bottom"><div><strong>${money(s.price, s.currency)}</strong><p>${escapeHTML(s.currency)} / ${cycle.toLowerCase()}</p></div>
      <div><button class="action-btn" data-edit="${id}">Edit</button> <button class="action-btn" data-delete="${id}">Delete</button></div></div>
    </article>`;
  }).join("")}</div>`;
}
