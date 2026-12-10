"use strict";

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const STORAGE_KEY = "freshly_pantry_v1";
const SHOP_KEY = "freshly_shopping_v1";
const WASTE_KEY = "freshly_waste_v1";

const pictures = {
  "Apple":"https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500&q=80",
  "Banana":"https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&q=80",
  "Tomatoes":"https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=500&q=80",
  "Milk":"https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&q=80",
  "Eggs":"https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=500&q=80",
  "Bread":"https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&q=80",
  "Spinach":"https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80",
  "Orange":"https://images.unsplash.com/photo-1547514701-42782101795e?w=500&q=80",
  "Cheese":"https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500&q=80",
  "Chicken":"https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=500&q=80"
};
const fallbackImage = "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&q=80";

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0,10);
}
const seedItems = [
  {id:"a1",name:"Apple",category:"Fruits & Vegetables",quantity:8,unit:"pcs",location:"Fridge",expiry:dateOffset(5),price:0.5},
  {id:"a2",name:"Banana",category:"Fruits & Vegetables",quantity:4,unit:"pcs",location:"Pantry",expiry:dateOffset(2),price:0.3},
  {id:"a3",name:"Tomatoes",category:"Fruits & Vegetables",quantity:2,unit:"kg",location:"Fridge",expiry:dateOffset(1),price:2.2},
  {id:"a4",name:"Milk",category:"Dairy",quantity:1,unit:"L",location:"Fridge",expiry:dateOffset(3),price:1.8},
  {id:"a5",name:"Eggs",category:"Dairy",quantity:2,unit:"box",location:"Fridge",expiry:dateOffset(12),price:3.5},
  {id:"a6",name:"Bread",category:"Bakery",quantity:1,unit:"pack",location:"Pantry",expiry:dateOffset(4),price:2},
  {id:"a7",name:"Spinach",category:"Fruits & Vegetables",quantity:1,unit:"pack",location:"Fridge",expiry:dateOffset(0),price:1.4},
  {id:"a8",name:"Orange",category:"Fruits & Vegetables",quantity:3,unit:"pcs",location:"Fridge",expiry:dateOffset(8),price:0.7},
  {id:"a9",name:"Cheese",category:"Dairy",quantity:0.2,unit:"kg",location:"Fridge",expiry:dateOffset(15),price:5},
  {id:"a10",name:"Chicken",category:"Meat & Fish",quantity:1,unit:"kg",location:"Freezer",expiry:dateOffset(20),price:7}
];

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
let items = readStorage(STORAGE_KEY, seedItems);
let shopping = readStorage(SHOP_KEY, []);
let waste = readStorage(WASTE_KEY, []);
let categoryChart = null;
let analyticsChart = null;
let toastTimer;

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    localStorage.setItem(SHOP_KEY, JSON.stringify(shopping));
    localStorage.setItem(WASTE_KEY, JSON.stringify(waste));
  } catch {
    showToast("Storage is full. Remove some data or export a backup.");
  }
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function imageFor(name) {
  return pictures[name] || fallbackImage;
}
function daysUntil(date) {
  if (!date) return null;
  const today = new Date(); today.setHours(0,0,0,0);
  const target = new Date(date + "T00:00:00");
  return Math.ceil((target - today) / 86400000);
}
function formatDate(date) {
  if (!date) return "No expiry date";
  return new Date(date + "T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
}
function money(value) {
  return "$" + Number(value || 0).toFixed(2);
}
function expiryStatus(item) {
  const days = daysUntil(item.expiry);
  if (days === null) return {label:"No expiry date",className:""};
  if (days < 0) return {label:"Expired",className:"danger"};
  if (days === 0) return {label:"Expires today",className:"danger"};
  if (days <= 3) return {label:`${days} day${days===1?"":"s"} left`,className:"danger"};
  if (days <= 7) return {label:`${days} days left`,className:"warning"};
  return {label:"Fresh",className:""};
}
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"),2600);
}

function navigate(page) {
  if (!$("#page-" + page)) return;
  $$(".page").forEach(el => el.classList.toggle("active",el.id === "page-" + page));
  $$(".nav-link").forEach(el => el.classList.toggle("active",el.dataset.page === page));
  if (page === "analytics") renderCharts();
  window.scrollTo({top:0,behavior:"smooth"});
}
$$("[data-page]").forEach(button => button.addEventListener("click",event => {
  event.preventDefault();
  navigate(button.dataset.page);
}));
$$("[data-go]").forEach(button => button.addEventListener("click",() => navigate(button.dataset.go)));
$$(".category-link").forEach(button => button.addEventListener("click",() => {
  navigate("pantry");
  $("#categoryFilter").value = button.dataset.category;
  renderPantry();
}));

function updateDashboard() {
  const expiring = items.filter(item => {
    const days = daysUntil(item.expiry);
    return days !== null && days >= 0 && days <= 3;
  });
  const low = items.filter(item => item.quantity > 0 && item.quantity <= 2);
  const totalValue = items.reduce((sum,item) => sum + item.quantity * item.price,0);
  $("#totalItems").textContent = items.length;
  $("#expiringItems").textContent = expiring.length;
  $("#lowStock").textContent = low.length;
  $("#totalValue").textContent = money(totalValue);
  $("#expiryCount").textContent = expiring.length;
  $("#notificationDot").style.display = expiring.length ? "block" : "none";
  $("#shoppingCount").textContent = shopping.filter(item => !item.done).length;
  $("#analyticsItems").textContent = items.length;
  $("#wastedItems").textContent = waste.length;
  $("#wasteValue").textContent = money(waste.reduce((sum,item)=>sum + item.value,0));
  renderPopular();
  renderOverviewExpiry();
  renderInventory();
  renderExpiry();
  renderShopping();
  renderInsights();
  renderWaste();
  renderCharts();
}
function renderPopular() {
  const target = $("#popularItems");
  target.innerHTML = items.slice(0,4).map(item => `
    <article class="product-card">
      <span class="product-price">${money(item.price)}</span>
      <img src="${imageFor(item.name)}" alt="${escapeHTML(item.name)}" loading="lazy">
      <strong>${escapeHTML(item.name)}</strong>
      <small>${escapeHTML(item.quantity)} ${escapeHTML(item.unit)} · ${escapeHTML(item.location)}</small>
    </article>`).join("") || `<div class="empty-state">Your pantry is waiting for its first item.</div>`;
}
function expiryRow(item) {
  const status = expiryStatus(item);
  return `<div class="compact-row"><img class="mini-thumb" src="${imageFor(item.name)}" alt=""><div class="compact-info"><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(formatDate(item.expiry))}</small></div><span class="date-badge">${escapeHTML(status.label)}</span></div>`;
}
function renderOverviewExpiry() {
  const list = items.filter(item => {
    const days = daysUntil(item.expiry);
    return days !== null && days >= 0 && days <= 7;
  }).sort((a,b)=>daysUntil(a.expiry)-daysUntil(b.expiry)).slice(0,4);
  $("#overviewExpiry").innerHTML = list.map(expiryRow).join("") || `<div class="empty-state">Everything looks fresh. Nice work! 🌱</div>`;
}
function renderPantry() {
  const search = ($("#pantrySearch")?.value || "").toLowerCase().trim();
  const category = $("#categoryFilter")?.value || "";
  const location = $("#locationFilter")?.value || "";
  const filtered = items.filter(item => item.name.toLowerCase().includes(search) && (!category || item.category === category) && (!location || item.location === location));
  $("#inventorySummary").textContent = `Showing ${filtered.length} of ${items.length} pantry items`;
  $("#inventoryGrid").innerHTML = filtered.map(item => {
    const status = expiryStatus(item);
    return `<article class="inventory-card"><div class="inventory-image"><img src="${imageFor(item.name)}" alt="${escapeHTML(item.name)}" loading="lazy"><span class="inventory-status ${status.className}">${escapeHTML(status.label)}</span></div><div class="inventory-body"><h3>${escapeHTML(item.name)}</h3><div class="inventory-meta">${escapeHTML(item.category)} · ${escapeHTML(item.location)}</div><div class="inventory-footer"><strong>${escapeHTML(item.quantity)} ${escapeHTML(item.unit)}</strong><div class="card-actions"><button class="small-action" data-edit="${escapeHTML(item.id)}">Edit</button><button class="small-action" data-waste="${escapeHTML(item.id)}">Waste</button><button class="small-action" data-delete="${escapeHTML(item.id)}">×</button></div></div></div></article>`;
  }).join("") || `<div class="empty-state">No items found. Try changing your filters or add an item.</div>`;
}
function renderInventory() {
  renderPantry();
  $("#inventoryGrid").onclick = event => {
    const edit = event.target.closest("[data-edit]");
    const remove = event.target.closest("[data-delete]");
    const wasteButton = event.target.closest("[data-waste]");
    if (edit) openModal(items.find(item => item.id === edit.dataset.edit));
    if (remove) deleteItem(remove.dataset.delete);
    if (wasteButton) recordWaste(wasteButton.dataset.waste);
  };
}
function renderExpiry() {
  const ordered = items.filter(item => item.expiry).sort((a,b)=>daysUntil(a.expiry)-daysUntil(b.expiry));
  const urgent = ordered.filter(item => daysUntil(item.expiry) <= 3);
  const upcoming = ordered.filter(item => daysUntil(item.expiry) > 3);
  $("#urgentExpiry").innerHTML = urgent.map(expiryRow).join("") || `<div class="empty-state">No urgent expiry items. 🌿</div>`;
  $("#upcomingExpiry").innerHTML = upcoming.map(expiryRow).join("") || `<div class="empty-state">No upcoming expiry dates.</div>`;
}
function renderShopping() {
  $("#shoppingProgress").textContent = `${shopping.filter(item=>!item.done).length} remaining`;
  $("#shoppingItems").innerHTML = shopping.map(item => `<div class="shopping-row ${item.done?"done":""}"><input type="checkbox" data-check="${escapeHTML(item.id)}" ${item.done?"checked":""}><span>${escapeHTML(item.name)}</span><button class="delete-shopping" data-remove-shopping="${escapeHTML(item.id)}" aria-label="Remove item">×</button></div>`).join("") || `<div class="empty-state">Your shopping list is empty. Add something you need.</div>`;
  $("#shoppingItems").onclick = event => {
    const check = event.target.closest("[data-check]");
    const remove = event.target.closest("[data-remove-shopping]");
    if (check) {
      const item = shopping.find(entry => entry.id === check.dataset.check);
      if (item) item.done = check.checked;
      save(); renderShopping(); updateDashboard();
    }
    if (remove) {
      shopping = shopping.filter(entry => entry.id !== remove.dataset.removeShopping);
      save(); renderShopping(); updateDashboard();
    }
  };
}
function renderInsights() {
  const expiring = items.filter(item => {
    const days = daysUntil(item.expiry);
    return days !== null && days >= 0 && days <= 3;
  });
  const low = items.filter(item => item.quantity > 0 && item.quantity <= 2);
  const expired = items.filter(item => item.expiry && daysUntil(item.expiry) < 0);
  const cards = [
    ["⏰","Use these first",expiring.length ? `${expiring.map(item=>item.name).join(", ")} ${expiring.length===1?"is":"are"} approaching their expiry date. Consider using them in your next meal.` : "No items are approaching expiry within the next three days."],
    ["🛒","Restock reminders",low.length ? `${low.map(item=>item.name).join(", ")} may need restocking soon. Check your quantities before shopping.` : "Your current stock levels look healthy."],
    ["♻️","Waste prevention",expired.length ? `${expired.length} item(s) have passed their recorded expiry date. Check their condition and update your inventory.` : "No past-expiry items are currently recorded."],
    ["📦","Storage overview",`You currently store food across ${new Set(items.map(item=>item.location)).size} storage location(s). Keep similar items organized.`]
  ];
  $("#insightsGrid").innerHTML = cards.map(card=>`<article class="insight-card"><span>${card[0]}</span><h3>${card[1]}</h3><p>${escapeHTML(card[2])}</p></article>`).join("");
}
function renderWaste() {
  $("#wasteHistory").innerHTML = waste.slice(-5).reverse().map(item=>`<div class="compact-row"><div class="compact-info"><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.date)}</small></div><span class="date-badge">${money(item.value)}</span></div>`).join("") || `<div class="empty-state">No food waste recorded yet.</div>`;
}
function renderCharts() {
  if (typeof Chart === "undefined") return;
  const categories = ["Fruits & Vegetables","Dairy","Meat & Fish","Bakery","Beverages","Other"];
  const values = categories.map(category=>items.filter(item=>item.category===category).length);
  const colors = ["#67ad77","#efc66e","#e88f82","#e8a36d","#80b3ce","#b4a0d9"];
  if (categoryChart) categoryChart.destroy();
  if (analyticsChart) analyticsChart.destroy();
  const options = {responsive:true,maintainAspectRatio:true,plugins:{legend:{position:"bottom",labels:{boxWidth:9,usePointStyle:true,font:{size:9}}}}};
  const ctx1 = $("#categoryChart");
  const ctx2 = $("#analyticsChart");
  if (ctx1) categoryChart = new Chart(ctx1,{type:"doughnut",data:{labels:categories,datasets:[{data:values,backgroundColor:colors,borderWidth:3,borderColor:"#fff"}]},options:{...options,cutout:"68%"}});
  if (ctx2) analyticsChart = new Chart(ctx2,{type:"bar",data:{labels:categories,datasets:[{label:"Items",data:values,backgroundColor:colors,borderRadius:7}]},options:{...options,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0}},x:{ticks:{font:{size:9}}}}}});
}

function openModal(item) {
  $("#itemForm").reset();
  $("#itemId").value = item?.id || "";
  $("#modalTitle").textContent = item ? "Edit pantry item" : "Add pantry item";
  $("#itemName").value = item?.name || "";
  $("#itemCategory").value = item?.category || "Fruits & Vegetables";
  $("#itemQuantity").value = item?.quantity ?? 1;
  $("#itemUnit").value = item?.unit || "pcs";
  $("#itemLocation").value = item?.location || "Pantry";
  $("#itemExpiry").value = item?.expiry || "";
  $("#itemPrice").value = item?.price ?? 0;
  $("#itemModal").classList.add("open");
  $("#itemName").focus();
}
function closeModal() {
  $("#itemModal").classList.remove("open");
}
function deleteItem(id) {
  const item = items.find(entry=>entry.id===id);
  if (!item || !confirm(`Remove ${item.name} from your pantry?`)) return;
  items = items.filter(entry=>entry.id!==id);
  save(); updateDashboard(); showToast("Item removed from your pantry.");
}
$("#itemForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name = $("#itemName").value.trim();
  const quantity = Number($("#itemQuantity").value);
  const price = Number($("#itemPrice").value);
  if (!name || !Number.isFinite(quantity) || quantity <= 0 || quantity > 99999 || !Number.isFinite(price) || price < 0 || price > 999999) {
    showToast("Please enter valid item details."); return;
  }
  const id = $("#itemId").value;
  const item = {
    id:id || crypto.randomUUID(),
    name,
    category:$("#itemCategory").value,
    quantity,
    unit:$("#itemUnit").value,
    location:$("#itemLocation").value,
    expiry:$("#itemExpiry").value,
    price
  };
  if (id) items = items.map(entry=>entry.id===id?item:entry);
  else items.unshift(item);
  save(); closeModal(); updateDashboard(); showToast(id?"Item updated successfully.":"New item added to your pantry.");
});
$$("[data-close]").forEach(button=>button.addEventListener("click",closeModal));
$("#itemModal").addEventListener("click",event=>{if(event.target.id==="itemModal")closeModal();});
$("#addItemBtn").addEventListener("click",()=>openModal());
$("#pantryAddBtn").addEventListener("click",()=>openModal());
$("#pantrySearch").addEventListener("input",renderPantry);
$("#categoryFilter").addEventListener("change",renderPantry);
$("#locationFilter").addEventListener("change",renderPantry);
$("#globalSearch").addEventListener("input",event=>{
  navigate("pantry");
  $("#pantrySearch").value = event.target.value;
  renderPantry();
});
$("#notificationBtn").addEventListener("click",()=>navigate("expiry"));
$("#topShoppingBtn").addEventListener("click",()=>navigate("shopping"));
$("#shoppingAddBtn").addEventListener("click",addShoppingItem);
$("#shoppingInput").addEventListener("keydown",event=>{if(event.key==="Enter")addShoppingItem();});
function addShoppingItem() {
  const input = $("#shoppingInput");
  const name = input.value.trim();
  if (!name) return;
  if (name.length > 80) {showToast("Item name is too long.");return;}
  shopping.push({id:crypto.randomUUID(),name,done:false});
  input.value = "";
  save(); renderShopping(); updateDashboard(); showToast("Added to your shopping list.");
}
$("#clearBought").addEventListener("click",()=>{
  shopping = shopping.filter(item=>!item.done);
  save(); renderShopping(); updateDashboard(); showToast("Completed items cleared.");
});
function recordWaste(id) {
  const item = items.find(entry=>entry.id===id);
  if (!item) return;
  const amount = prompt(`How many ${item.unit} of ${item.name} were wasted?`,String(item.quantity));
  if (amount === null) return;
  const quantity = Number(amount);
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > item.quantity) {
    showToast("Enter a valid quantity within available stock."); return;
  }
  waste.push({id:crypto.randomUUID(),name:item.name,date:new Date().toLocaleDateString(),value:quantity*item.price});
  item.quantity = Number((item.quantity-quantity).toFixed(2));
  if (item.quantity === 0) items = items.filter(entry=>entry.id!==id);
  save(); updateDashboard(); showToast("Food waste record saved.");
}
$("#recordWasteBtn").addEventListener("click",()=>{
  if (!items.length) {showToast("Add a pantry item first.");return;}
  const choices = items.map((item,index)=>`${index+1}. ${item.name} (${item.quantity} ${item.unit})`).join("\n");
  const choice = prompt("Select the item number to record as waste:\n"+choices);
  if (choice === null) return;
  const index = Number(choice)-1;
  if (!Number.isInteger(index) || !items[index]) {showToast("Invalid selection.");return;}
  recordWaste(items[index].id);
});
$("#globalSearch").addEventListener("keydown",event=>{if(event.key==="Escape"){event.target.value="";$("#pantrySearch").value="";renderPantry();}});
document.addEventListener("keydown",event=>{
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==="k") {
    event.preventDefault(); $("#globalSearch").focus();
  }
  if (event.key==="Escape") closeModal();
});
updateDashboard();
