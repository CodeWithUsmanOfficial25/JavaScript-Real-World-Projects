// App state: projects, selection, undo history and saving.
(function (SW) {
  const data = SW.data;
  const storage = SW.storage;
  const clamp = SW.utils.clamp;

  const HISTORY_LIMIT = 30;
  const COALESCE_MS = 1000;
  const SAVE_DELAY_MS = 400;

  const state = {
    db: { projects: [], activeProjectId: "" },
    ui: { tab: "board", sceneId: "", frameId: "", sheetOpen: false },
    saveStatus: "saved"
  };
  const history = { undo: [], redo: [], label: "", time: 0 };
  const listeners = [];
  let saveTimer = 0;

  function subscribe(listener) {
    listeners.push(listener);
  }

  function emit(reason, detail) {
    listeners.forEach(function (listener) {
      listener(reason, detail || {});
    });
  }

  // ---- Reading state ----

  function project() {
    return state.db.projects.find(function (item) {
      return item.id === state.db.activeProjectId;
    });
  }

  function sceneContext() {
    const scenes = project().scenes;
    const index = Math.max(0, scenes.findIndex(function (scene) {
      return scene.id === state.ui.sceneId;
    }));
    return { scene: scenes[index], index: index };
  }

  function findFrame(frameId) {
    const scenes = project().scenes;
    for (let s = 0; s < scenes.length; s += 1) {
      const index = scenes[s].frames.findIndex(function (frame) {
        return frame.id === frameId;
      });
      if (index !== -1) {
        return {
          scene: scenes[s],
          sceneIndex: s,
          frame: scenes[s].frames[index],
          frameIndex: index
        };
      }
    }
    return null;
  }

  function selectedFrame() {
    return state.ui.frameId ? findFrame(state.ui.frameId) : null;
  }

  function allFrames() {
    const list = [];
    project().scenes.forEach(function (scene, s) {
      scene.frames.forEach(function (frame, f) {
        list.push({
          scene: scene,
          sceneIndex: s,
          frame: frame,
          frameIndex: f,
          number: s + 1 + "." + (f + 1)
        });
      });
    });
    return list;
  }

  function stats() {
    const frames = allFrames();
    const runtime = frames.reduce(function (total, item) {
      return total + item.frame.duration;
    }, 0);
    return {
      scenes: project().scenes.length,
      frames: frames.length,
      runtime: runtime
    };
  }

  // ---- Selection keeps pointing at something real ----

  function ensureSelection() {
    const scenes = project().scenes;
    const scene = scenes.find(function (item) {
      return item.id === state.ui.sceneId;
    }) || scenes[0];
    state.ui.sceneId = scene.id;
    const hasFrame = scene.frames.some(function (frame) {
      return frame.id === state.ui.frameId;
    });
    if (!hasFrame) {
      state.ui.frameId = "";
      state.ui.sheetOpen = false;
    }
  }

  function selectScene(sceneId) {
    state.ui.sceneId = sceneId;
    state.ui.frameId = "";
    state.ui.sheetOpen = false;
    ensureSelection();
    emit("selection");
  }

  function selectFrame(frameId, options) {
    const found = findFrame(frameId);
    if (!found) {
      return;
    }
    const openSheet = !options || options.openSheet !== false;
    state.ui.sceneId = found.scene.id;
    state.ui.frameId = frameId;
    state.ui.sheetOpen = openSheet;
    emit("selection");
  }

  function closeSheet() {
    state.ui.sheetOpen = false;
    emit("selection");
  }

  function setTab(tab) {
    state.ui.tab = tab;
    emit("tab");
  }

  // ---- History (undo and redo) ----

  function recordHistory(label) {
    const now = Date.now();
    const sameEdit = label && label === history.label;
    const recent = now - history.time < COALESCE_MS;
    history.time = now;
    if (sameEdit && recent) {
      return;
    }
    history.label = label;
    history.undo.push(JSON.stringify(project()));
    history.redo = [];
    if (history.undo.length > HISTORY_LIMIT) {
      history.undo.shift();
    }
  }

  function restoreSnapshot(json) {
    const restored = JSON.parse(json);
    const index = state.db.projects.findIndex(function (item) {
      return item.id === restored.id;
    });
    state.db.projects[index] = restored;
    history.label = "";
    ensureSelection();
    scheduleSave();
    emit("project");
  }

  function undo() {
    if (!history.undo.length) {
      return false;
    }
    history.redo.push(JSON.stringify(project()));
    restoreSnapshot(history.undo.pop());
    return true;
  }

  function redo() {
    if (!history.redo.length) {
      return false;
    }
    history.undo.push(JSON.stringify(project()));
    restoreSnapshot(history.redo.pop());
    return true;
  }

  function canUndo() {
    return history.undo.length > 0;
  }

  function canRedo() {
    return history.redo.length > 0;
  }

  // ---- Saving ----

  function writeNow() {
    const result = storage.save(state.db);
    state.saveStatus = result.ok ? "saved" : "error:" + result.reason;
    emit("status");
  }

  function scheduleSave() {
    state.saveStatus = "saving";
    emit("status");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(writeNow, SAVE_DELAY_MS);
  }

  function flushSave() {
    if (state.saveStatus === "saving") {
      clearTimeout(saveTimer);
      writeNow();
    }
  }

  // Every edit to the active project goes through here.
  function change(reason, label, mutate, detail) {
    recordHistory(label);
    mutate(project());
    project().updatedAt = Date.now();
    ensureSelection();
    scheduleSave();
    emit(reason, detail);
  }

  // ---- Project fields ----

  function setTitle(value) {
    change("title", "title", function (current) {
      current.title = data.cleanText(value, 80, "Untitled project");
    });
  }

  function setAspect(value) {
    change("aspect", "", function (current) {
      current.aspect = data.cleanProject({ aspect: value }).aspect;
    });
  }

  function setScript(value) {
    change("script", "script", function (current) {
      current.script = String(value).slice(0, 200000);
    });
  }

  // ---- Scenes ----

  function addScene() {
    if (project().scenes.length >= data.MAX_SCENES) {
      return null;
    }
    const number = project().scenes.length + 1;
    const scene = data.createScene("Scene " + number, []);
    change("structure", "", function (current) {
      current.scenes.push(scene);
    });
    selectScene(scene.id);
    return scene;
  }

  function renameScene(sceneId, name) {
    change("scene-edit", "scene:" + sceneId, function (current) {
      const scene = current.scenes.find(function (item) {
        return item.id === sceneId;
      });
      scene.name = data.cleanText(name, 60, "Untitled scene");
    });
  }

  function deleteScene(sceneId) {
    if (project().scenes.length <= 1) {
      return false;
    }
    change("structure", "", function (current) {
      current.scenes = current.scenes.filter(function (scene) {
        return scene.id !== sceneId;
      });
    });
    return true;
  }

  function moveScene(sceneId, delta) {
    const scenes = project().scenes;
    const from = scenes.findIndex(function (scene) {
      return scene.id === sceneId;
    });
    const to = clamp(from + delta, 0, scenes.length - 1);
    if (from === -1 || from === to) {
      return;
    }
    change("structure", "", function (current) {
      const moved = current.scenes.splice(from, 1)[0];
      current.scenes.splice(to, 0, moved);
    });
  }

  // ---- Frames ----

  function insertionIndex(scene) {
    const selectedIndex = scene.frames.findIndex(function (frame) {
      return frame.id === state.ui.frameId;
    });
    return selectedIndex === -1 ? scene.frames.length : selectedIndex + 1;
  }

  function addFrame(fields, options) {
    const scene = sceneContext().scene;
    if (scene.frames.length >= data.MAX_FRAMES) {
      return null;
    }
    const frame = data.createFrame(fields || {});
    const at = insertionIndex(scene);
    change("structure", "", function () {
      scene.frames.splice(at, 0, frame);
    });
    const openSheet = !options || options.openSheet !== false;
    selectFrame(frame.id, { openSheet: openSheet });
    return frame;
  }

  function updateFrame(frameId, patch) {
    const found = findFrame(frameId);
    if (!found) {
      return;
    }
    const label = "frame:" + frameId + ":" + Object.keys(patch).join(",");
    change("frame-edit", label, function () {
      const merged = Object.assign({}, found.frame, patch);
      Object.assign(found.frame, data.cleanFrame(merged, false));
      found.frame.id = frameId;
    }, { frameId: frameId });
  }

  function deleteFrame(frameId) {
    change("structure", "", function (current) {
      current.scenes.forEach(function (scene) {
        scene.frames = scene.frames.filter(function (frame) {
          return frame.id !== frameId;
        });
      });
    });
  }

  function duplicateFrame(frameId) {
    const found = findFrame(frameId);
    if (!found || found.scene.frames.length >= data.MAX_FRAMES) {
      return null;
    }
    const copy = data.cleanFrame(found.frame, true);
    copy.title = data.cleanText(copy.title + " copy", 70, copy.title);
    change("structure", "", function () {
      found.scene.frames.splice(found.frameIndex + 1, 0, copy);
    });
    selectFrame(copy.id);
    return copy;
  }

  // Moves a frame to a slot in any scene. The slot counts the original list.
  function moveFrame(frameId, targetSceneId, slot) {
    const found = findFrame(frameId);
    const target = project().scenes.find(function (scene) {
      return scene.id === targetSceneId;
    });
    if (!found || !target) {
      return;
    }
    const sameScene = found.scene.id === target.id;
    if (!sameScene && target.frames.length >= data.MAX_FRAMES) {
      return;
    }
    let index = clamp(slot, 0, target.frames.length);
    if (sameScene && found.frameIndex < index) {
      index -= 1;
    }
    if (sameScene && index === found.frameIndex) {
      return;
    }
    const keepSheet = state.ui.sheetOpen;
    change("structure", "", function () {
      found.scene.frames.splice(found.frameIndex, 1);
      target.frames.splice(index, 0, found.frame);
    });
    selectFrame(frameId, { openSheet: keepSheet });
  }

  function moveFrameBy(frameId, delta) {
    const found = findFrame(frameId);
    if (!found) {
      return;
    }
    const last = found.scene.frames.length - 1;
    const to = clamp(found.frameIndex + delta, 0, last);
    if (to === found.frameIndex) {
      return;
    }
    change("structure", "", function () {
      found.scene.frames.splice(found.frameIndex, 1);
      found.scene.frames.splice(to, 0, found.frame);
    });
  }

  // ---- Projects ----

  function resetSession() {
    history.undo = [];
    history.redo = [];
    history.label = "";
    state.ui.tab = "board";
    state.ui.sceneId = "";
    state.ui.frameId = "";
    state.ui.sheetOpen = false;
    ensureSelection();
  }

  function activate(newProject) {
    state.db.projects.unshift(newProject);
    state.db.activeProjectId = newProject.id;
    resetSession();
    scheduleSave();
    emit("project");
  }

  function createProject(templateId) {
    activate(data.createProject(templateId));
  }

  function importProject(imported) {
    activate(imported);
  }

  function openProject(projectId) {
    state.db.activeProjectId = projectId;
    resetSession();
    scheduleSave();
    emit("project");
  }

  function duplicateProject(projectId) {
    const source = state.db.projects.find(function (item) {
      return item.id === projectId;
    });
    const copy = data.cleanProject(source, true);
    copy.title = data.cleanText(source.title + " copy", 80, source.title);
    state.db.projects.unshift(copy);
    scheduleSave();
    emit("projects");
  }

  function deleteProject(projectId) {
    const wasActive = projectId === state.db.activeProjectId;
    state.db.projects = state.db.projects.filter(function (item) {
      return item.id !== projectId;
    });
    if (!state.db.projects.length) {
      state.db.projects.push(data.createProject("blank"));
    }
    if (wasActive) {
      state.db.activeProjectId = state.db.projects[0].id;
      resetSession();
    }
    scheduleSave();
    emit(wasActive ? "project" : "projects");
  }

  function init() {
    const saved = storage.load();
    if (saved && saved.projects.length) {
      state.db = saved;
    } else {
      const first = data.createProject("film");
      state.db = { projects: [first], activeProjectId: first.id };
    }
    resetSession();
    if (!storage.isAvailable()) {
      state.saveStatus = "error:blocked";
    }
    emit("project");
  }

  SW.store = {
    init: init,
    subscribe: subscribe,
    project: project,
    projects: function () {
      return state.db.projects;
    },
    activeProjectId: function () {
      return state.db.activeProjectId;
    },
    ui: function () {
      return state.ui;
    },
    saveStatus: function () {
      return state.saveStatus;
    },
    sceneContext: sceneContext,
    findFrame: findFrame,
    selectedFrame: selectedFrame,
    allFrames: allFrames,
    stats: stats,
    selectScene: selectScene,
    selectFrame: selectFrame,
    closeSheet: closeSheet,
    setTab: setTab,
    undo: undo,
    redo: redo,
    canUndo: canUndo,
    canRedo: canRedo,
    flushSave: flushSave,
    setTitle: setTitle,
    setAspect: setAspect,
    setScript: setScript,
    addScene: addScene,
    renameScene: renameScene,
    deleteScene: deleteScene,
    moveScene: moveScene,
    addFrame: addFrame,
    updateFrame: updateFrame,
    deleteFrame: deleteFrame,
    duplicateFrame: duplicateFrame,
    moveFrame: moveFrame,
    moveFrameBy: moveFrameBy,
    createProject: createProject,
    importProject: importProject,
    openProject: openProject,
    duplicateProject: duplicateProject,
    deleteProject: deleteProject
  };
})(window.SW = window.SW || {});
