// Project bar, tabs, script, shot list and export panels.
(function (SW) {
  const utils = SW.utils;
  const $ = utils.$;
  const el = utils.el;
  const store = SW.store;
  const data = SW.data;
  const TABS = ["board", "script", "shots", "export"];
  const shotFilter = { scene: "all", search: "" };

  // ---- Tabs ----

  function renderTabs() {
    const active = store.ui().tab;
    TABS.forEach(function (name) {
      const selected = name === active;
      const tab = $("tab-" + name);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      $("panel-" + name).hidden = !selected;
    });
  }

  function onTabKey(event) {
    const index = TABS.indexOf(store.ui().tab);
    let next = index;
    if (event.key === "ArrowRight") {
      next = (index + 1) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      next = (index + TABS.length - 1) % TABS.length;
    } else {
      return;
    }
    event.preventDefault();
    store.setTab(TABS[next]);
    $("tab-" + TABS[next]).focus();
  }

  function bindTabs() {
    $("studioTabs").addEventListener("click", function (event) {
      const tab = event.target.closest("[data-tab]");
      if (tab) {
        store.setTab(tab.dataset.tab);
      }
    });
    $("studioTabs").addEventListener("keydown", onTabKey);
  }

  // ---- Project bar ----

  function renderProjectFields() {
    const current = store.project();
    const title = $("projectTitle");
    if (document.activeElement !== title) {
      title.value = current.title;
    }
    $("aspectSelect").value = current.aspect;
  }

  function renderStats() {
    const stats = store.stats();
    $("statScenes").textContent = stats.scenes;
    $("statFrames").textContent = stats.frames;
    $("statRuntime").textContent = utils.formatDuration(stats.runtime);
  }

  function bindProjectBar() {
    data.ASPECTS.forEach(function (aspect) {
      const option = el("option", { text: aspect.label });
      option.value = aspect.value;
      $("aspectSelect").append(option);
    });
    $("projectTitle").addEventListener("input", function (event) {
      store.setTitle(event.target.value);
    });
    $("projectTitle").addEventListener("blur", renderProjectFields);
    $("aspectSelect").addEventListener("change", function (event) {
      store.setAspect(event.target.value);
    });
  }

  // ---- Script ----

  function renderScript() {
    $("scriptText").value = store.project().script;
    renderScriptStats();
  }

  function renderScriptStats() {
    const text = store.project().script;
    const words = utils.countWords(text);
    const minutes = Math.ceil(words / 200);
    $("statWords").textContent = words.toLocaleString();
    $("statChars").textContent = text.length.toLocaleString();
    $("statRead").textContent = minutes + " min";
  }

  function frameFromSelection() {
    const area = $("scriptText");
    const picked = area.value.slice(area.selectionStart, area.selectionEnd).trim();
    if (!picked) {
      SW.toast("Select a line in the script first.");
      return;
    }
    const title = picked.split(/\s+/).slice(0, 6).join(" ");
    const frame = store.addFrame(
      { title: title, desc: picked },
      { openSheet: false }
    );
    if (!frame) {
      SW.toast("This scene already has " + data.MAX_FRAMES + " frames.");
      return;
    }
    const name = store.sceneContext().scene.name;
    SW.toast("Frame added to " + name + ".");
  }

  function bindScript() {
    $("scriptText").addEventListener("input", function (event) {
      store.setScript(event.target.value);
    });
    $("frameFromSelection").addEventListener("click", frameFromSelection);
  }

  // ---- Shot list ----

  function renderSceneFilter() {
    const select = $("shotScene");
    const scenes = store.project().scenes;
    utils.clear(select);
    select.append(buildOption("all", "All scenes"));
    scenes.forEach(function (scene, index) {
      select.append(buildOption(scene.id, utils.pad(index + 1) + " " + scene.name));
    });
    const exists = scenes.some(function (scene) {
      return scene.id === shotFilter.scene;
    });
    shotFilter.scene = exists ? shotFilter.scene : "all";
    select.value = shotFilter.scene;
  }

  function buildOption(value, label) {
    const option = el("option", { text: label });
    option.value = value;
    return option;
  }

  function matchesFilter(item) {
    const sceneOk = shotFilter.scene === "all" || item.scene.id === shotFilter.scene;
    const query = shotFilter.search.trim().toLowerCase();
    const haystack = [item.frame.title, item.frame.shot, item.frame.move, item.frame.desc]
      .join(" ")
      .toLowerCase();
    return sceneOk && (!query || haystack.indexOf(query) !== -1);
  }

  function buildShotRow(item) {
    const open = el("button", {
      className: "link-button",
      text: item.frame.title,
      attrs: { type: "button", "data-frame": item.frame.id }
    });
    const dot = el("span", {
      className: "color-dot",
      attrs: { "data-color": item.frame.color, "aria-hidden": "true" }
    });
    return el("tr", {}, [
      el("td", { className: "cell-number", text: item.number }),
      el("td", { text: item.scene.name }),
      el("td", {}, [dot, open]),
      el("td", { text: item.frame.shot }),
      el("td", { text: item.frame.move }),
      el("td", { text: item.frame.duration + "s" })
    ]);
  }

  function renderShots() {
    renderSceneFilter();
    const rows = $("shotRows");
    const matches = store.allFrames().filter(matchesFilter);
    const seconds = matches.reduce(function (total, item) {
      return total + item.frame.duration;
    }, 0);
    utils.clear(rows);
    matches.forEach(function (item) {
      rows.append(buildShotRow(item));
    });
    $("shotEmpty").hidden = matches.length > 0;
    const count = utils.plural(matches.length, "frame");
    $("shotTotal").textContent = count + ", " + utils.formatDuration(seconds) + " total";
  }

  function openShotFrame(event) {
    const button = event.target.closest("[data-frame]");
    if (!button) {
      return;
    }
    store.setTab("board");
    store.selectFrame(button.dataset.frame);
  }

  function bindShots() {
    $("shotScene").addEventListener("change", function (event) {
      shotFilter.scene = event.target.value;
      renderShots();
    });
    $("shotSearch").addEventListener("input", function (event) {
      shotFilter.search = event.target.value;
      renderShots();
    });
    $("shotRows").addEventListener("click", openShotFrame);
    $("downloadCsvShots").addEventListener("click", downloadCsv);
  }

  // ---- Export ----

  function renderExport() {
    const current = store.project();
    $("exportTitle").textContent = current.title;
    $("exportSummary").textContent = SW.exporter.summaryText(current);
    SW.exporter.renderPreview($("exportScenePreview"), current);
  }

  function downloadCsv() {
    SW.exporter.downloadCsv(store.project());
    SW.toast("Shot list downloaded.");
  }

  function downloadJson() {
    SW.exporter.downloadJson(store.project());
    SW.toast("Project backup downloaded.");
  }

  function printBoard() {
    SW.exporter.renderPrint($("printArea"), store.project());
    window.print();
  }

  function readFileText(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () {
        resolve(String(reader.result));
      };
      reader.onerror = function () {
        reject(new Error("That file could not be read."));
      };
      reader.readAsText(file);
    });
  }

  async function importFile(file) {
    if (!file) {
      return;
    }
    try {
      const result = SW.storage.parseImport(await readFileText(file));
      if (result.error) {
        SW.toast(result.error);
        return;
      }
      store.importProject(result.project);
      SW.toast("Imported \u201c" + result.project.title + "\u201d.");
    } catch (error) {
      SW.toast(error.message);
    }
  }

  function bindExport() {
    $("printBoard").addEventListener("click", printBoard);
    $("downloadCsv").addEventListener("click", downloadCsv);
    $("downloadJson").addEventListener("click", downloadJson);
    $("importJson").addEventListener("click", function () {
      $("importInput").click();
    });
    $("importInput").addEventListener("change", function (event) {
      const file = event.target.files[0];
      event.target.value = "";
      importFile(file);
    });
  }

  function init() {
    bindTabs();
    bindProjectBar();
    bindScript();
    bindShots();
    bindExport();
  }

  SW.panels = {
    init: init,
    renderTabs: renderTabs,
    renderProjectFields: renderProjectFields,
    renderStats: renderStats,
    renderScript: renderScript,
    renderScriptStats: renderScriptStats,
    renderShots: renderShots,
    renderExport: renderExport
  };
})(window.SW = window.SW || {});
