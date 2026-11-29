function parseLocalDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  date.setHours(0, 0, 0, 0);
  return date;
}

function toDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addMonthsClamped(date, amount) {
  const result = new Date(date.getFullYear(), date.getMonth(), 1);
  const targetDay = date.getDate();
  result.setMonth(result.getMonth() + amount);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(targetDay, lastDay));
  return result;
}

export function formatDate(value) {
  const date = parseLocalDate(value);
  return date ? date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "Not set";
}

export function daysUntil(value) {
  const date = parseLocalDate(value);
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dateUTC = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const todayUTC = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((dateUTC - todayUTC) / 86400000);
}

export function nextDate(value, cycle) {
  let date = parseLocalDate(value);
  if (!date) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let guard = 0; date < today && guard < 1000; guard++) {
    if (cycle === "Yearly") {
      const day = date.getDate();
      date = new Date(date.getFullYear() + 1, date.getMonth(), 1);
      date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
    } else if (cycle === "Weekly") {
      date.setDate(date.getDate() + 7);
    } else if (cycle === "Quarterly") {
      date = addMonthsClamped(date, 3);
    } else {
      date = addMonthsClamped(date, 1);
    }
  }
  return toDateKey(date);
}
