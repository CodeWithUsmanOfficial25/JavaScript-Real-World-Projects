import { daysUntil } from "../utils/dateUtils.js";
export function renewalAlerts(items) {
  return items.filter(s=>{const d=daysUntil(s.nextBilling);return d!==null&&d>=0&&d<=7;});
}
