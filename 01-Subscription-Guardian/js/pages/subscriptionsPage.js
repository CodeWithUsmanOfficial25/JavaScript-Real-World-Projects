import { state } from "../state.js";
import { renderSubscriptionCards } from "../components/subscriptionList.js";
export function render() {
 return `<div class="page-heading"><div><div class="eyebrow">YOUR SERVICES</div><h1>My Subscriptions</h1><p class="subtitle">Manage every recurring service in one place.</p></div><button class="primary-btn" id="addSubscription">＋ Add subscription</button></div>
 <div class="toolbar"><input class="field" id="searchSubscriptions" placeholder="Search subscriptions..."><select class="field" id="categoryFilter"><option value="">All categories</option>${["Entertainment","Software","Music","Cloud Storage","Education","Fitness","Other"].map(x=>`<option>${x}</option>`).join("")}</select><select class="field" id="sortSubscriptions"><option value="name">Name</option><option value="price">Price</option><option value="date">Next renewal</option></select></div>
 <div id="subscriptionCards">${renderSubscriptionCards(state.subscriptions)}</div>`;
}
