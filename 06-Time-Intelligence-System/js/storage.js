(function () {
  const KEY = "time-intelligence-v1";
  const defaults = {
    tasks: [],
    activities: [],
    focusSessions: [],
    zones: ["Asia/Karachi", "Europe/London", "America/New_York"],
    settings: { name: "Usman", weekStart: "1" }
  };

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (!saved || typeof saved !== "object") return structuredCopy(defaults);
      return {
        tasks: Array.isArray(saved.tasks) ? saved.tasks : [],
        activities: Array.isArray(saved.activities) ? saved.activities : [],
        focusSessions: Array.isArray(saved.focusSessions) ? saved.focusSessions : [],
        zones: Array.isArray(saved.zones) ? saved.zones : defaults.zones.slice(),
        settings: { ...defaults.settings, ...(saved.settings || {}) }
      };
    } catch {
      return structuredCopy(defaults);
    }
  }

  function structuredCopy(value) {
    return JSON.parse(JSON.stringify(value));
  }

  let data = load();

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  window.TimeStore = {
    get() { return data; },
    save,
    update(callback) {
      callback(data);
      return save();
    },
    reset() {
      data = structuredCopy(defaults);
      save();
      return data;
    }
  };
})();