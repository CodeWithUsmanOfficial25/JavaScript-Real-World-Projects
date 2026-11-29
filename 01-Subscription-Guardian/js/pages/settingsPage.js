import { state } from "../state.js";
import { currencies,setCurrency } from "../modules/currency.js";
export function render() {
 return `<div class="page-heading"><div><div class="eyebrow">PREFERENCES</div><h1>Settings</h1><p class="subtitle">Configure your workspace and data preferences.</p></div></div>
 <div class="settings-grid"><div class="card"><div class="card-heading"><h2>Currency preferences</h2></div>
 <div class="setting-row"><strong>Display currency</strong><p>Used for dashboard summaries. Different subscription currencies are not automatically exchanged.</p><select id="baseCurrency" class="field">${currencies.map(c=>`<option ${state.currency===c?"selected":""}>${c}</option>`).join("")}</select></div>
 <div class="setting-row"><strong>Currency support</strong><p>Subscriptions can each be recorded in their own currency. Reliable exchange-rate integration is a future enhancement.</p></div></div>
 <div class="card"><div class="card-heading"><h2>Data management</h2></div>
 <div class="setting-row"><strong>Storage provider</strong><p>Currently using browser LocalStorage on this device.</p><span class="pill">LOCAL STORAGE</span></div>
 <div class="setting-row"><strong>Export your data</strong><p>Download a JSON backup of your subscriptions.</p><button class="secondary-btn" id="exportData">Export JSON</button></div>
 <div class="setting-row"><strong>Delete all data</strong><p>This permanently clears subscription records from this browser.</p><button class="action-btn" id="clearData">Clear all records</button></div></div></div>`;
}
