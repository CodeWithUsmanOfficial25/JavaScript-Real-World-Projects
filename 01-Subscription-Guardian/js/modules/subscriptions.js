import { state, persist } from "../state.js";
export function addSubscription(item) {
  state.subscriptions.push({...item,id:crypto.randomUUID(),createdAt:new Date().toISOString()});
  persist();
}
export function updateSubscription(id,item) {
  state.subscriptions=state.subscriptions.map(s=>s.id===id?{...s,...item}:s);
  persist();
}
export function deleteSubscription(id) {
  state.subscriptions=state.subscriptions.filter(s=>s.id!==id);
  persist();
}
export function getSubscription(id) {
  return state.subscriptions.find(s=>s.id===id);
}
