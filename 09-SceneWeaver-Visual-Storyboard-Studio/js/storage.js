// Saving, loading and importing. Only this file touches localStorage.
(function (SW) {
  const STORAGE_KEY = "sceneweaver.studio.v2";
  const MAX_IMPORT_CHARS = 8000000;

  function isAvailable() {
    try {
      const probe = "__sceneweaver_probe__";
      localStorage.setItem(probe, "1");
      localStorage.removeItem(probe);
      return true;
    } catch (error) {
      return false;
    }
  }

  function readRaw() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function load() {
    const raw = readRaw();
    if (!raw) {
      return null;
    }
    try {
      return cleanDatabase(JSON.parse(raw));
    } catch (error) {
      return null;
    }
  }

  function cleanDatabase(raw) {
    const list = raw && Array.isArray(raw.projects) ? raw.projects : [];
    const projects = list.slice(0, 100).map(function (item) {
      return SW.data.cleanProject(item, false);
    });
    const active = projects.find(function (item) {
      return item.id === raw.activeProjectId;
    });
    const fallback = projects[0] ? projects[0].id : "";
    return {
      projects: projects,
      activeProjectId: active ? active.id : fallback
    };
  }

  function isQuotaError(error) {
    return error && (error.name === "QuotaExceededError" || error.code === 22);
  }

  function save(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: isQuotaError(error) ? "full" : "blocked" };
    }
  }

  // Accepts a SceneWeaver export, or a bare project object.
  function parseImport(text) {
    if (typeof text !== "string" || text.length > MAX_IMPORT_CHARS) {
      return { error: "That file is too large to import." };
    }
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch (error) {
      return { error: "That file is not valid JSON." };
    }
    const candidate = parsed && parsed.project ? parsed.project : parsed;
    if (!candidate || !Array.isArray(candidate.scenes)) {
      return { error: "That file is not a SceneWeaver project." };
    }
    return { project: SW.data.cleanProject(candidate, true) };
  }

  SW.storage = {
    isAvailable: isAvailable,
    load: load,
    save: save,
    parseImport: parseImport
  };
})(window.SW = window.SW || {});
