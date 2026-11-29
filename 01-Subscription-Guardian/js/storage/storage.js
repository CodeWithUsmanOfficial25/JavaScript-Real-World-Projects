const KEY = "subscriptionGuardianData";

export function loadData() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Subscription Guardian: unable to read saved data.", error);
    return [];
  }
}

export function saveData(data) {
  try {
    if (!Array.isArray(data)) throw new TypeError("Subscription data must be an array.");
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("Subscription Guardian: unable to save data.", error);
    return false;
  }
}
