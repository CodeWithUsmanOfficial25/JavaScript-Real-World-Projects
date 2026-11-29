import { state, persist } from "./state.js";
import * as Dashboard from "./pages/dashboardPage.js";
import * as Subscriptions from "./pages/subscriptionsPage.js";
import * as Calendar from "./pages/calendarPage.js";
import * as Analytics from "./pages/analyticsPage.js";
import * as Insights from "./pages/insightsPage.js";
import * as Settings from "./pages/settingsPage.js";
import { openSubscriptionForm } from "./components/subscriptionForm.js";
import { renderSubscriptionCards } from "./components/subscriptionList.js";
import { getSubscription, deleteSubscription } from "./modules/subscriptions.js";
import { toast } from "./components/modal.js";
import { categoryTotals } from "./modules/analytics.js";
import { monthlyAmount } from "./modules/billing.js";

const pages = { dashboard: Dashboard, subscriptions: Subscriptions, calendar: Calendar, analytics: Analytics, insights: Insights, settings: Settings };
const names = { dashboard: "Overview", subscriptions: "My Subscriptions", calendar: "Payment Calendar", analytics: "Analytics", insights: "Smart Insights", settings: "Settings" };
const content = document.getElementById("pageContent");
let dashboardChart = null;
let categoryChart = null;

function destroyCharts() {
  if (dashboardChart) { dashboardChart.destroy(); dashboardChart = null; }
  if (categoryChart) { categoryChart.destroy(); categoryChart = null; }
}

function navigate(page) {
  if (!pages[page]) return;
  destroyCharts();
  state.page = page;
  content.innerHTML = pages[page].render();
  document.getElementById("pageName").textContent = names[page];
  document.querySelectorAll(".nav-link").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  document.getElementById("sidebar").classList.remove("open");
  bindPage();
  if (page === "dashboard") drawDashboardChart();
  if (page === "analytics") drawCategoryChart();
}

function refreshSubscriptionCards() {
  const search = document.getElementById("searchSubscriptions");
  const category = document.getElementById("categoryFilter");
  const sort = document.getElementById("sortSubscriptions");
  let list = [...state.subscriptions];
  if (search) list = list.filter(item => String(item.name || "").toLowerCase().includes(search.value.toLowerCase()));
  if (category?.value) list = list.filter(item => item.category === category.value);
  if (sort?.value === "price") list.sort((a, b) => monthlyAmount(b) - monthlyAmount(a));
  if (sort?.value === "date") list.sort((a, b) => String(a.nextBilling).localeCompare(String(b.nextBilling)));
  if (sort?.value === "name") list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const root = document.getElementById("subscriptionCards");
  if (root) root.innerHTML = renderSubscriptionCards(list);
}

function bindPage() {
  const add = document.getElementById("addSubscription");
  if (add) add.onclick = () => openSubscriptionForm(null, () => { navigate("subscriptions"); toast("Subscription added successfully."); });

  const search = document.getElementById("searchSubscriptions");
  const category = document.getElementById("categoryFilter");
  const sort = document.getElementById("sortSubscriptions");
  [search, category, sort].filter(Boolean).forEach(element => {
    element.addEventListener(element === search ? "input" : "change", refreshSubscriptionCards);
  });

  const previous = document.getElementById("prevMonth");
  const next = document.getElementById("nextMonth");
  if (previous) previous.onclick = () => { state.calendarDate = new Date(state.calendarDate.getFullYear(), state.calendarDate.getMonth() - 1, 1); navigate("calendar"); };
  if (next) next.onclick = () => { state.calendarDate = new Date(state.calendarDate.getFullYear(), state.calendarDate.getMonth() + 1, 1); navigate("calendar"); };

  const currency = document.getElementById("baseCurrency");
  if (currency) currency.onchange = () => {
    state.currency = currency.value;
    try { localStorage.setItem("sgCurrency", currency.value); }
    catch (error) { console.error("Unable to save currency preference.", error); }
    navigate("settings");
    toast("Currency preference saved.");
  };

  const exportButton = document.getElementById("exportData");
  if (exportButton) exportButton.onclick = () => {
    const blob = new Blob([JSON.stringify(state.subscriptions, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "subscription-guardian-backup.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const clear = document.getElementById("clearData");
  if (clear) clear.onclick = () => {
    if (confirm("This will permanently delete all subscription records. Continue?")) {
      state.subscriptions = [];
      if (persist()) { navigate("settings"); toast("Local records cleared."); }
      else toast("Could not clear saved data. Check browser storage.");
    }
  };
}

content.addEventListener("click", event => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) { navigate(pageButton.dataset.page); return; }

  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const item = getSubscription(editButton.dataset.edit);
    if (item) openSubscriptionForm(item, () => { navigate("subscriptions"); toast("Changes saved."); });
  }
  if (deleteButton && confirm("Delete this subscription?")) {
    deleteSubscription(deleteButton.dataset.delete);
    navigate("subscriptions");
    toast("Subscription deleted.");
  }
});

document.querySelectorAll(".nav-link").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.page));
});
document.getElementById("menuToggle").onclick = () => document.getElementById("sidebar").classList.toggle("open");

function drawDashboardChart() {
  const canvas = document.getElementById("spendingChart");
  if (!canvas || !window.Chart) return;
  const groups = categoryTotals(state.subscriptions, state.currency);
  dashboardChart = new Chart(canvas, {
    type: "bar",
    data: { labels: Object.keys(groups), datasets: [{ label: `Monthly equivalent (${state.currency})`, data: Object.values(groups), backgroundColor: ["#20c997", "#5aa9ff", "#ffb86b", "#a78bfa", "#ff7373", "#55d6be", "#e6d66a"], borderRadius: 7, borderSkipped: false }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: "#91aaa4" }, grid: { display: false } }, y: { ticks: { color: "#91aaa4" }, grid: { color: "#294044" } } } }
  });
}

function drawCategoryChart() {
  const canvas = document.getElementById("categoryChart");
  if (!canvas || !window.Chart) return;
  const groups = categoryTotals(state.subscriptions, state.currency);
  categoryChart = new Chart(canvas, {
    type: "doughnut",
    data: { labels: Object.keys(groups), datasets: [{ data: Object.values(groups), backgroundColor: ["#20c997", "#5aa9ff", "#ffb86b", "#a78bfa", "#ff7373", "#55d6be", "#e6d66a"], borderColor: "#182629", borderWidth: 4, hoverOffset: 8 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { color: "#b7c9c2", padding: 16 } } } }
  });
}

navigate("dashboard");
