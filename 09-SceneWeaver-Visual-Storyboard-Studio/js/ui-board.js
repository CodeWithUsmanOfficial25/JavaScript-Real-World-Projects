// Storyboard tab: scene rail, frame grid and the frame inspector.
(function (SW) {
  const utils = SW.utils;
  const $ = utils.$;
  const el = utils.el;
  const store = SW.store;
  const data = SW.data;

  const MAX_IMAGE_SIDE = 800;
  let dragId = "";

  // ---- Scene rail ----

  function buildSceneItem(scene, index, active) {
    const button = el("button", {
      className: "scene-item" + (active ? " active" : ""),
      attrs: { type: "button", "data-scene": scene.id }
    }, [
      el("span", { className: "scene-item-number", text: utils.pad(index + 1) }),
      el("span", { className: "scene-item-name", text: scene.name }),
      el("span", { className: "scene-item-count", text: String(scene.frames.length) })
    ]);
    if (active) {
      button.setAttribute("aria-current", "true");
    }
    return button;
  }

  function renderRail() {
    const list = $("sceneList");
    const scenes = store.project().scenes;
    const activeId = store.ui().sceneId;
    utils.clear(list);
    scenes.forEach(function (scene, index) {
      list.append(buildSceneItem(scene, index, scene.id === activeId));
    });
    $("railCount").textContent = utils.pad(scenes.length);
  }

  function renderHeading() {
    const context = store.sceneContext();
    const total = store.project().scenes.length;
    const input = $("sceneName");
    $("sceneLabel").textContent = "Scene " + utils.pad(context.index + 1);
    if (document.activeElement !== input) {
      input.value = context.scene.name;
    }
    $("frameCount").textContent = utils.plural(context.scene.frames.length, "frame");
    $("sceneUp").disabled = context.index === 0;
    $("sceneDown").disabled = context.index === total - 1;
    $("sceneDelete").disabled = total === 1;
  }

  // ---- Frame grid ----

  function buildThumb(frame, number) {
    const thumb = el("div", { className: "frame-thumb" });
    if (frame.image) {
      thumb.append(el("img", {
        attrs: { src: frame.image, alt: "", draggable: "false" }
      }));
    } else {
      thumb.append(el("div", { className: "thumb-placeholder" }, [
        SW.photos.image(frame.art, 640),
        el("span", { text: data.shotCode(frame.shot) })
      ]));
    }
    thumb.append(
      el("span", { className: "frame-number", text: number }),
      el("span", { className: "frame-time", text: frame.duration + "s" })
    );
    return thumb;
  }

  function buildCardInfo(frame) {
    return el("div", { className: "frame-info" }, [
      el("h3", { text: frame.title }),
      el("p", {}, [
        el("span", { text: frame.shot }),
        el("span", { text: frame.move })
      ])
    ]);
  }

  function buildCard(frame, sceneIndex, frameIndex) {
    const selected = frame.id === store.ui().frameId;
    const number = sceneIndex + 1 + "." + (frameIndex + 1);
    return el("div", {
      className: "frame-card" + (selected ? " selected" : ""),
      attrs: {
        role: "button",
        tabindex: "0",
        draggable: "true",
        "aria-pressed": String(selected),
        "aria-label": "Frame " + number + ", " + frame.title,
        "data-id": frame.id,
        "data-color": frame.color
      }
    }, [buildThumb(frame, number), buildCardInfo(frame)]);
  }

  function buildEmptyState() {
    return el("div", { className: "empty-state" }, [
      el("h3", { text: "This scene has no frames yet." }),
      el("p", { text: "A frame is one picture in your sequence." }),
      el("button", {
        className: "btn btn-primary",
        text: "Add the first frame",
        attrs: { type: "button", "data-action": "add-frame" }
      })
    ]);
  }

  function focusedCardId() {
    const active = document.activeElement;
    const card = active && active.closest ? active.closest(".frame-card") : null;
    return card ? card.dataset.id : "";
  }

  function focusCard(frameId) {
    const card = $("frameGrid").querySelector("[data-id='" + frameId + "']");
    if (card) {
      card.focus();
    }
  }

  function renderGrid() {
    const grid = $("frameGrid");
    const context = store.sceneContext();
    const keepFocus = focusedCardId();
    grid.style.setProperty("--frame-ratio", data.aspectRatio(store.project().aspect));
    utils.clear(grid);
    if (!context.scene.frames.length) {
      grid.append(buildEmptyState());
      return;
    }
    context.scene.frames.forEach(function (frame, index) {
      grid.append(buildCard(frame, context.index, index));
    });
    if (keepFocus) {
      focusCard(keepFocus);
    }
  }

  function refreshCard(frameId) {
    const found = store.findFrame(frameId);
    const card = $("frameGrid").querySelector("[data-id='" + frameId + "']");
    if (!found || !card) {
      return;
    }
    card.replaceWith(buildCard(found.frame, found.sceneIndex, found.frameIndex));
  }

  // ---- Inspector ----

  function renderSwatches() {
    const found = store.selectedFrame();
    const current = found ? found.frame.color : "none";
    $("colorSwatches").querySelectorAll("button").forEach(function (button) {
      const pressed = button.dataset.color === current;
      button.setAttribute("aria-pressed", String(pressed));
    });
  }

  function renderImagePreview(frame) {
    const box = $("imagePreview");
    utils.clear(box);
    if (frame.image) {
      box.append(el("img", {
        attrs: { src: frame.image, alt: "Reference for " + frame.title }
      }));
    } else {
      box.append(
        SW.photos.image(frame.art, 640),
        el("span", {
          className: "image-note",
          text: "Sample photo. Add your own image to replace it."
        })
      );
    }
    $("removeImage").disabled = !frame.image;
  }

  function renderInspectorExtras() {
    const found = store.selectedFrame();
    if (!found) {
      return;
    }
    const last = found.scene.frames.length - 1;
    $("frameNumber").textContent = found.sceneIndex + 1 + "." + (found.frameIndex + 1);
    $("moveEarlier").disabled = found.frameIndex === 0;
    $("moveLater").disabled = found.frameIndex === last;
    renderSwatches();
    renderImagePreview(found.frame);
  }

  function renderInspector() {
    const found = store.selectedFrame();
    const sheetOpen = store.ui().sheetOpen;
    $("emptyInspector").hidden = Boolean(found);
    $("frameEditor").hidden = !found;
    $("boardLayout").classList.toggle("sheet-open", sheetOpen && Boolean(found));
    if (!found) {
      return;
    }
    $("frameTitle").value = found.frame.title;
    $("shotType").value = found.frame.shot;
    $("cameraMove").value = found.frame.move;
    $("frameDescription").value = found.frame.desc;
    $("frameDuration").value = found.frame.duration;
    renderInspectorExtras();
  }

  // ---- Actions ----

  function isWideScreen() {
    return window.matchMedia("(min-width: 1100px)").matches;
  }

  function addFrameFromUi() {
    const frame = store.addFrame();
    if (!frame) {
      SW.toast("This scene already has " + data.MAX_FRAMES + " frames.");
      return;
    }
    if (isWideScreen()) {
      $("frameTitle").focus();
      $("frameTitle").select();
    }
  }

  function addSceneFromUi() {
    const scene = store.addScene();
    if (!scene) {
      SW.toast("A project can have up to " + data.MAX_SCENES + " scenes.");
      return;
    }
    $("sceneName").focus();
    $("sceneName").select();
  }

  function removeSelectedFrame() {
    const found = store.selectedFrame();
    if (!found) {
      return;
    }
    store.deleteFrame(found.frame.id);
    SW.toast("Frame removed.", {
      label: "Undo",
      run: function () {
        store.undo();
      }
    });
  }

  async function removeScene() {
    const context = store.sceneContext();
    const count = context.scene.frames.length;
    if (count > 0) {
      const ok = await SW.dialogs.confirm({
        title: "Delete this scene?",
        message: "\u201c" + context.scene.name + "\u201d and its "
          + utils.plural(count, "frame") + " will be removed.",
        action: "Delete scene"
      });
      if (!ok) {
        return;
      }
    }
    if (store.deleteScene(context.scene.id)) {
      SW.toast("Scene deleted.", {
        label: "Undo",
        run: function () {
          store.undo();
        }
      });
    }
  }

  function patchSelected(patch) {
    const found = store.selectedFrame();
    if (found) {
      store.updateFrame(found.frame.id, patch);
    }
  }

  // ---- Images ----

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = function () {
        URL.revokeObjectURL(url);
        resolve(image);
      };
      image.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("That image could not be read."));
      };
      image.src = url;
    });
  }

  function shrinkImage(image) {
    const longest = Math.max(image.width, image.height);
    const scale = Math.min(1, MAX_IMAGE_SIDE / longest);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    context.fillStyle = "#1b110e";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.72);
  }

  async function attachImage(file) {
    if (!file || file.type.indexOf("image/") !== 0) {
      SW.toast("Choose an image file.");
      return;
    }
    try {
      const image = await loadImage(file);
      patchSelected({ image: shrinkImage(image) });
    } catch (error) {
      SW.toast(error.message);
    }
  }

  function onImageChosen(event) {
    const file = event.target.files[0];
    event.target.value = "";
    attachImage(file);
  }

  // ---- Drag and drop ----

  function clearDropMarks() {
    document.querySelectorAll(".drop-before, .drop-after, .drop-target").forEach(function (node) {
      node.classList.remove("drop-before", "drop-after", "drop-target");
    });
  }

  function dropSlot(event) {
    const card = event.target.closest(".frame-card");
    const scene = store.sceneContext().scene;
    if (!card) {
      return { card: null, slot: scene.frames.length, after: false };
    }
    const box = card.getBoundingClientRect();
    const after = event.clientX > box.left + box.width / 2;
    const index = scene.frames.findIndex(function (frame) {
      return frame.id === card.dataset.id;
    });
    return { card: card, slot: index + (after ? 1 : 0), after: after };
  }

  function onDragStart(event) {
    const card = event.target.closest(".frame-card");
    if (!card) {
      return;
    }
    dragId = card.dataset.id;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", dragId);
    card.classList.add("dragging");
  }

  function onDragOver(event) {
    if (!dragId) {
      return;
    }
    event.preventDefault();
    clearDropMarks();
    const target = dropSlot(event);
    if (target.card) {
      target.card.classList.add(target.after ? "drop-after" : "drop-before");
    }
  }

  function onDrop(event) {
    if (!dragId) {
      return;
    }
    event.preventDefault();
    const target = dropSlot(event);
    const frameId = dragId;
    onDragEnd();
    store.moveFrame(frameId, store.sceneContext().scene.id, target.slot);
  }

  function onDragEnd() {
    dragId = "";
    clearDropMarks();
    document.querySelectorAll(".dragging").forEach(function (node) {
      node.classList.remove("dragging");
    });
  }

  function onRailDragOver(event) {
    const item = event.target.closest("[data-scene]");
    if (!dragId || !item) {
      return;
    }
    event.preventDefault();
    clearDropMarks();
    item.classList.add("drop-target");
  }

  function onRailDrop(event) {
    const item = event.target.closest("[data-scene]");
    if (!dragId || !item) {
      return;
    }
    event.preventDefault();
    const frameId = dragId;
    onDragEnd();
    store.moveFrame(frameId, item.dataset.scene, Infinity);
  }

  // ---- Events ----

  function onGridClick(event) {
    if (event.target.closest("[data-action='add-frame']")) {
      addFrameFromUi();
      return;
    }
    const card = event.target.closest(".frame-card");
    if (card) {
      store.selectFrame(card.dataset.id);
    }
  }

  function arrowStep(key) {
    if (key === "ArrowRight") {
      return 1;
    }
    return key === "ArrowLeft" ? -1 : 0;
  }

  function onGridKey(event) {
    const card = event.target.closest(".frame-card");
    if (!card || event.target !== card) {
      return;
    }
    const id = card.dataset.id;
    const step = arrowStep(event.key);
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      store.selectFrame(id);
    } else if (event.altKey && step) {
      event.preventDefault();
      store.moveFrameBy(id, step);
      focusCard(id);
    }
  }

  function onRailClick(event) {
    const item = event.target.closest("[data-scene]");
    if (item) {
      store.selectScene(item.dataset.scene);
    }
  }

  function bindGrid() {
    const grid = $("frameGrid");
    grid.addEventListener("click", onGridClick);
    grid.addEventListener("keydown", onGridKey);
    grid.addEventListener("dragstart", onDragStart);
    grid.addEventListener("dragover", onDragOver);
    grid.addEventListener("drop", onDrop);
    grid.addEventListener("dragend", onDragEnd);
    const rail = $("sceneList");
    rail.addEventListener("click", onRailClick);
    rail.addEventListener("dragover", onRailDragOver);
    rail.addEventListener("drop", onRailDrop);
    rail.addEventListener("dragleave", clearDropMarks);
  }

  function bindToolbar() {
    $("addFrame").addEventListener("click", addFrameFromUi);
    $("addScene").addEventListener("click", addSceneFromUi);
    $("sceneDelete").addEventListener("click", removeScene);
    $("sceneUp").addEventListener("click", function () {
      store.moveScene(store.sceneContext().scene.id, -1);
    });
    $("sceneDown").addEventListener("click", function () {
      store.moveScene(store.sceneContext().scene.id, 1);
    });
    $("sceneName").addEventListener("input", function (event) {
      store.renameScene(store.sceneContext().scene.id, event.target.value);
    });
    $("sceneName").addEventListener("blur", renderHeading);
  }

  function bindTextField(id, key) {
    $(id).addEventListener("input", function (event) {
      const patch = {};
      patch[key] = event.target.value;
      patchSelected(patch);
    });
  }

  function bindDuration() {
    const input = $("frameDuration");
    input.addEventListener("input", function () {
      const value = Number(input.value);
      const valid = Number.isInteger(value) && value >= 1 && value <= 120;
      if (valid) {
        patchSelected({ duration: value });
      }
    });
    input.addEventListener("change", function () {
      patchSelected({ duration: input.value });
      const found = store.selectedFrame();
      input.value = found ? found.frame.duration : "";
    });
  }

  function buildSwatches() {
    const group = $("colorSwatches");
    data.COLORS.forEach(function (color) {
      group.append(el("button", {
        className: "swatch",
        attrs: {
          type: "button",
          "data-color": color.id,
          "aria-label": color.label,
          title: color.label
        },
        on: {
          click: function () {
            patchSelected({ color: color.id });
          }
        }
      }));
    });
  }

  function fillSelect(id, values) {
    const select = $(id);
    values.forEach(function (value) {
      select.append(el("option", { text: value, attrs: { value: value } }));
    });
  }

  function bindInspector() {
    fillSelect("shotType", data.SHOT_TYPES.map(function (item) {
      return item.name;
    }));
    fillSelect("cameraMove", data.MOVEMENTS);
    buildSwatches();
    bindTextField("frameTitle", "title");
    bindTextField("shotType", "shot");
    bindTextField("cameraMove", "move");
    bindTextField("frameDescription", "desc");
    bindDuration();
    $("addImage").addEventListener("click", function () {
      $("imageInput").click();
    });
    $("imageInput").addEventListener("change", onImageChosen);
    $("removeImage").addEventListener("click", function () {
      patchSelected({ image: "" });
    });
    $("moveEarlier").addEventListener("click", function () {
      moveSelected(-1);
    });
    $("moveLater").addEventListener("click", function () {
      moveSelected(1);
    });
    $("duplicateFrame").addEventListener("click", duplicateSelected);
    $("deleteFrame").addEventListener("click", removeSelectedFrame);
    $("closeSheet").addEventListener("click", store.closeSheet);
    $("sheetBackdrop").addEventListener("click", store.closeSheet);
  }

  function moveSelected(delta) {
    const found = store.selectedFrame();
    if (found) {
      store.moveFrameBy(found.frame.id, delta);
    }
  }

  function duplicateSelected() {
    const found = store.selectedFrame();
    if (found && !store.duplicateFrame(found.frame.id)) {
      SW.toast("This scene already has " + data.MAX_FRAMES + " frames.");
    }
  }

  function init() {
    bindGrid();
    bindToolbar();
    bindInspector();
  }

  SW.board = {
    init: init,
    renderRail: renderRail,
    renderHeading: renderHeading,
    renderGrid: renderGrid,
    refreshCard: refreshCard,
    renderInspector: renderInspector,
    renderInspectorExtras: renderInspectorExtras
  };
})(window.SW = window.SW || {});
