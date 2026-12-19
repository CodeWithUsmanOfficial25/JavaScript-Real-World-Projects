// Toast messages, confirm dialog and the projects dialog.
(function (SW) {
  const utils = SW.utils;
  const $ = utils.$;
  const el = utils.el;
  const store = SW.store;
  const data = SW.data;
  let toastTimer = 0;

  // ---- Toast ----

  function showToast(message, action) {
    const toast = $("toast");
    utils.clear(toast);
    toast.append(el("span", { text: message }));
    if (action) {
      toast.append(buildToastAction(action));
    }
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, action ? 6000 : 3200);
  }

  function buildToastAction(action) {
    return el("button", {
      className: "toast-action",
      text: action.label,
      attrs: { type: "button" },
      on: {
        click: function () {
          hideToast();
          action.run();
        }
      }
    });
  }

  function hideToast() {
    $("toast").classList.remove("visible");
  }

  // ---- Confirm ----

  function confirmAction(options) {
    return new Promise(function (resolve) {
      const dialog = $("confirmDialog");
      $("confirmTitle").textContent = options.title;
      $("confirmMessage").textContent = options.message;
      $("confirmOk").textContent = options.action;
      dialog.returnValue = "cancel";
      dialog.addEventListener("close", function () {
        resolve(dialog.returnValue === "ok");
      }, { once: true });
      dialog.showModal();
    });
  }

  // ---- Projects dialog ----

  function buildTemplateButton(template) {
    return el("button", {
      className: "template-card",
      attrs: { type: "button", "data-template": template.id }
    }, [
      SW.photos.image(template.art, 640),
      el("strong", { text: template.name }),
      el("span", { text: template.summary })
    ]);
  }

  function renderTemplates() {
    const list = $("templateList");
    utils.clear(list);
    data.TEMPLATES.forEach(function (template) {
      list.append(buildTemplateButton(template));
    });
  }

  function projectMeta(item) {
    const frames = item.scenes.reduce(function (total, scene) {
      return total + scene.frames.length;
    }, 0);
    const parts = [
      utils.plural(item.scenes.length, "scene"),
      utils.plural(frames, "frame"),
      "edited " + utils.formatDate(item.updatedAt)
    ];
    return parts.join(", ");
  }

  function buildProjectRow(item) {
    const current = item.id === store.activeProjectId();
    const openLabel = current ? "Current" : "Open";
    return el("li", { className: "project-row" }, [
      el("div", { className: "project-row-info" }, [
        el("strong", { text: item.title }),
        el("span", { text: projectMeta(item) })
      ]),
      el("div", { className: "button-row" }, [
        buildRowButton(openLabel, "open", item.id, current),
        buildRowButton("Duplicate", "duplicate", item.id, false),
        buildRowButton("Delete", "delete", item.id, false)
      ])
    ]);
  }

  function buildRowButton(label, action, id, disabled) {
    const attrs = {
      type: "button",
      "data-action": action,
      "data-id": id
    };
    if (disabled) {
      attrs.disabled = "";
    }
    return el("button", {
      className: "btn btn-quiet btn-small",
      text: label,
      attrs: attrs
    });
  }

  function renderProjectList() {
    const list = $("projectList");
    utils.clear(list);
    const sorted = store.projects().slice().sort(function (a, b) {
      return b.updatedAt - a.updatedAt;
    });
    sorted.forEach(function (item) {
      list.append(buildProjectRow(item));
    });
  }

  function openProjects() {
    renderProjectList();
    $("projectsDialog").showModal();
  }

  function closeProjects() {
    const dialog = $("projectsDialog");
    if (dialog.open) {
      dialog.close();
    }
  }

  async function deleteProjectWithConfirm(id) {
    const target = store.projects().find(function (item) {
      return item.id === id;
    });
    const ok = await confirmAction({
      title: "Delete this project?",
      message: "\u201c" + target.title + "\u201d will be removed from "
        + "this device. This cannot be undone.",
      action: "Delete project"
    });
    if (ok) {
      store.deleteProject(id);
      showToast("Project deleted.");
    }
  }

  function onProjectListClick(event) {
    const button = event.target.closest("[data-action]");
    if (!button) {
      return;
    }
    const id = button.dataset.id;
    if (button.dataset.action === "open") {
      store.openProject(id);
      closeProjects();
    } else if (button.dataset.action === "duplicate") {
      store.duplicateProject(id);
      showToast("Project duplicated.");
    } else {
      deleteProjectWithConfirm(id);
    }
  }

  function onTemplateClick(event) {
    const card = event.target.closest("[data-template]");
    if (!card) {
      return;
    }
    store.createProject(card.dataset.template);
    closeProjects();
    showToast("New project created.");
  }

  function onBackdropClick(event) {
    if (event.target === $("projectsDialog")) {
      closeProjects();
    }
  }

  function init() {
    renderTemplates();
    $("templateList").addEventListener("click", onTemplateClick);
    $("projectList").addEventListener("click", onProjectListClick);
    $("closeProjects").addEventListener("click", closeProjects);
    $("projectsDialog").addEventListener("click", onBackdropClick);
  }

  SW.toast = showToast;
  SW.dialogs = {
    init: init,
    confirm: confirmAction,
    openProjects: openProjects,
    renderProjectList: renderProjectList,
    isProjectsOpen: function () {
      return $("projectsDialog").open;
    }
  };
})(window.SW = window.SW || {});
