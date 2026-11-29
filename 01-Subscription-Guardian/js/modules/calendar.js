import { nextDate } from "../utils/dateUtils.js";
export function upcoming(items) {
  return items.map(s=>({...s,nextBilling:nextDate(s.nextBilling,s.cycle)}))
    .sort((a,b)=>a.nextBilling.localeCompare(b.nextBilling));
}
