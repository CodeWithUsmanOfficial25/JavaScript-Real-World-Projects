import { state } from "../state.js";
import { addSubscription, updateSubscription } from "../modules/subscriptions.js";
import { validSubscription } from "../utils/validators.js";
import { currencies } from "../modules/currency.js";
import { escapeHTML } from "../utils/htmlUtils.js";

export function openSubscriptionForm(existing, onSave) {
  const root = document.getElementById("modalRoot");
  const safeName = escapeHTML(existing?.name || "");
  const safePrice = escapeHTML(existing?.price ?? "");
  const safeDate = escapeHTML(existing?.nextBilling || (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })());

  root.innerHTML = `<div class="modal-overlay" id="modalOverlay"><div class="modal">
  <h2>${existing ? "Edit subscription" : "Add subscription"}</h2>
  <form id="subscriptionForm"><div class="form-grid">
  <div class="form-group full"><label>Service name</label><input class="field" name="name" maxlength="80" required placeholder="e.g. Netflix" value="${safeName}"></div>
  <div class="form-group"><label>Price</label><input class="field" name="price" type="number" min="0.01" max="100000000" step="0.01" required value="${safePrice}"></div>
  <div class="form-group"><label>Currency</label><select class="field" name="currency">${currencies.map(c => `<option value="${c}" ${(existing?.currency || state.currency) === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
  <div class="form-group"><label>Billing cycle</label><select class="field" name="cycle">${["Monthly", "Yearly", "Weekly", "Quarterly"].map(c => `<option value="${c}" ${(existing?.cycle || "Monthly") === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
  <div class="form-group"><label>Category</label><select class="field" name="category">${["Entertainment", "Software", "Music", "Cloud Storage", "Education", "Fitness", "Other"].map(c => `<option value="${c}" ${(existing?.category || "Other") === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
  <div class="form-group full"><label>Next billing date</label><input class="field" type="date" name="nextBilling" required value="${safeDate}"></div>
  </div><div class="modal-actions"><button type="button" class="secondary-btn" id="cancelModal">Cancel</button><button class="primary-btn">${existing ? "Save changes" : "Add subscription"}</button></div></form></div></div>`;

  document.getElementById("cancelModal").onclick = () => { root.innerHTML = ""; };
  document.getElementById("modalOverlay").onclick = event => {
    if (event.target.id === "modalOverlay") root.innerHTML = "";
  };
  document.getElementById("subscriptionForm").onsubmit = event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    if (!validSubscription(data)) {
      alert("Please enter a valid name, positive price, supported currency, billing cycle, category and date.");
      return;
    }
    if (existing) updateSubscription(existing.id, data);
    else addSubscription(data);
    root.innerHTML = "";
    onSave();
  };
}
