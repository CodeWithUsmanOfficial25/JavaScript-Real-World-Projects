// Wires the store to the screens and sets up global shortcuts.
(function (SW) {
  const utils = SW.utils;
  const $ = utils.$;
  const store = SW.store;

  const STATUS_TEXT = {
    saved: "All changes saved",
    saving: "Saving\u2026",
    "error:full": "Storage full. Download a backup.",
    "error:blocked": "Can\u2019t save here. Download a backup."
  };

  // ---- Header ----

  function renderHeader() {
    const status = store.saveStatus();
    const label = $("saveStatus");
    label.textContent = STATUS_TEXT[status] || STATUS_TEXT.saved;
    label.classList.toggle("is-error", status.indexOf("error") === 0);
    label.classList.toggle("is-saving", status === "saving");
    $("undoBtn").disabled = !store.canUndo();
    $("redoBtn").disabled = !store.canRedo();
  }

  // ---- Tab content only renders while its tab is open ----

  function renderActiveTab() {
    const tab = store.ui().tab;
    if (tab === "script") {
      SW.panels.renderScriptStats();
    } else if (tab === "shots") {
      SW.panels.renderShots();
    } else if (tab === "export") {
      SW.panels.renderExport();
    }
  }

  function renderBoard() {
    SW.board.renderRail();
    SW.board.renderHeading();
    SW.board.renderGrid();
    SW.board.renderInspector();
  }

  function renderEverything() {
    renderHeader();
    SW.panels.renderTabs();
    SW.panels.renderProjectFields();
    SW.panels.renderStats();
    SW.panels.renderScript();
    renderBoard();
    renderActiveTab();
  }

  function renderStructure() {
    renderHeader();
    SW.panels.renderStats();
    renderBoard();
    renderActiveTab();
  }

  function renderFrameEdit(detail) {
    renderHeader();
    SW.panels.renderStats();
    SW.board.refreshCard(detail.frameId);
    SW.board.renderInspectorExtras();
    renderActiveTab();
  }

  function renderSelection() {
    SW.board.renderRail();
    SW.board.renderHeading();
    SW.board.renderGrid();
    SW.board.renderInspector();
  }

  function renderSceneEdit() {
    renderHeader();
    SW.board.renderRail();
    renderActiveTab();
  }

  function renderTitle() {
    renderHeader();
    renderActiveTab();
  }

  function renderAspect() {
    renderHeader();
    SW.board.renderGrid();
    renderActiveTab();
  }

  function renderTabChange() {
    SW.panels.renderTabs();
    renderActiveTab();
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }

  const RENDERERS = {
    project: function () {
      renderEverything();
      refreshProjectsDialog();
    },
    projects: refreshProjectsDialog,
    structure: renderStructure,
    selection: renderSelection,
    "frame-edit": renderFrameEdit,
    "scene-edit": renderSceneEdit,
    title: renderTitle,
    aspect: renderAspect,
    script: function () {
      renderHeader();
      SW.panels.renderScriptStats();
    },
    status: renderHeader,
    tab: renderTabChange
  };

  function refreshProjectsDialog() {
    if (SW.dialogs.isProjectsOpen()) {
      SW.dialogs.renderProjectList();
    }
  }

  function onStoreChange(reason, detail) {
    const render = RENDERERS[reason];
    if (render) {
      render(detail);
    }
  }

  // ---- Shortcuts ----

  function isTyping(target) {
    const tag = target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  }

  function onKeyDown(event) {
    if ($("studio").hidden) {
      return;
    }
    if (event.key === "Escape" && store.ui().sheetOpen) {
      store.closeSheet();
      return;
    }
    const modifier = event.ctrlKey || event.metaKey;
    if (!modifier || isTyping(event.target)) {
      return;
    }
    const key = event.key.toLowerCase();
    const wantsRedo = (key === "z" && event.shiftKey) || key === "y";
    if (wantsRedo) {
      event.preventDefault();
      store.redo();
    } else if (key === "z") {
      event.preventDefault();
      store.undo();
    }
  }

  // ---- Start guide on the storyboard tab ----

  const GUIDE_KEY = "sceneweaver-guide-hidden";

  function guideWasHidden() {
    try {
      return window.localStorage.getItem(GUIDE_KEY) === "yes";
    } catch (error) {
      return false;
    }
  }

  function hideGuide() {
    $("startGuide").hidden = true;
    try {
      window.localStorage.setItem(GUIDE_KEY, "yes");
    } catch (error) {
      // Storage is blocked. The guide just comes back next visit.
    }
  }

  function setupGuide() {
    $("startGuide").hidden = guideWasHidden();
    $("closeGuide").addEventListener("click", hideGuide);
  }

  function bindGlobal() {
    setupGuide();
    $("undoBtn").addEventListener("click", store.undo);
    $("redoBtn").addEventListener("click", store.redo);
    $("projectsBtn").addEventListener("click", SW.dialogs.openProjects);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("beforeprint", function () {
      SW.exporter.renderPrint($("printArea"), store.project());
    });
    window.addEventListener("beforeunload", store.flushSave);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") {
        store.flushSave();
      }
    });
  }

  function start() {
    SW.dialogs.init();
    SW.board.init();
    SW.panels.init();
    SW.welcome.init();
    bindGlobal();
    store.subscribe(onStoreChange);
    store.init();
  }

  start();
})(window.SW = window.SW || {});
