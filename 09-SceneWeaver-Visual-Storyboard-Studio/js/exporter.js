// Builds exports: JSON, CSV and the print layout.
(function (SW) {
  const utils = SW.utils;
  const el = utils.el;

  function summaryText(project) {
    const scenes = project.scenes;
    const frames = scenes.reduce(function (total, scene) {
      return total + scene.frames.length;
    }, 0);
    const seconds = scenes.reduce(function (total, scene) {
      return total + sceneSeconds(scene);
    }, 0);
    const parts = [
      utils.plural(scenes.length, "scene"),
      utils.plural(frames, "frame"),
      utils.formatDuration(seconds) + " runtime"
    ];
    return parts.join(", ");
  }

  function sceneSeconds(scene) {
    return scene.frames.reduce(function (total, frame) {
      return total + frame.duration;
    }, 0);
  }

  function buildJson(project) {
    const payload = {
      app: "SceneWeaver",
      version: 2,
      exportedAt: new Date().toISOString(),
      project: project
    };
    return JSON.stringify(payload, null, 2);
  }

  function buildCsv(project) {
    const header = [
      "Shot",
      "Scene",
      "Frame",
      "Shot type",
      "Camera movement",
      "Duration (s)",
      "Colour",
      "Description"
    ];
    const rows = project.scenes.flatMap(function (scene, s) {
      return scene.frames.map(function (frame, f) {
        return [
          s + 1 + "." + (f + 1),
          scene.name,
          frame.title,
          frame.shot,
          frame.move,
          frame.duration,
          frame.color,
          frame.desc
        ];
      });
    });
    const lines = [header].concat(rows).map(function (row) {
      return row.map(utils.csvCell).join(",");
    });
    return "\ufeff" + lines.join("\r\n");
  }

  function downloadJson(project) {
    const name = utils.slugify(project.title) + ".sceneweaver.json";
    utils.downloadFile(name, buildJson(project), "application/json");
  }

  function downloadCsv(project) {
    const name = utils.slugify(project.title) + "-shot-list.csv";
    utils.downloadFile(name, buildCsv(project), "text/csv;charset=utf-8");
  }

  // ---- Screen preview on the Export tab ----

  function buildPreviewScene(scene, sceneIndex) {
    const items = scene.frames.map(function (frame, frameIndex) {
      const number = sceneIndex + 1 + "." + (frameIndex + 1);
      const text = number + "  " + frame.title + ", " + frame.shot;
      return el("li", { text: text + ", " + frame.duration + "s" });
    });
    const heading = "Scene " + utils.pad(sceneIndex + 1) + ": " + scene.name;
    const list = items.length
      ? el("ul", {}, items)
      : el("p", { className: "muted", text: "No frames yet." });
    return el("section", { className: "preview-scene" }, [
      el("h3", { text: heading }),
      list
    ]);
  }

  function renderPreview(target, project) {
    utils.clear(target);
    project.scenes.forEach(function (scene, index) {
      target.append(buildPreviewScene(scene, index));
    });
  }

  // ---- Print layout ----

  function buildPrintThumb(frame) {
    const thumb = el("div", { className: "print-thumb" });
    if (frame.image) {
      thumb.append(el("img", { attrs: { src: frame.image, alt: "" } }));
    } else {
      thumb.append(el("span", { text: SW.data.shotCode(frame.shot) }));
    }
    return thumb;
  }

  function buildPrintFrame(frame, number) {
    const meta = frame.shot + ", " + frame.move + ", " + frame.duration + "s";
    return el("figure", { className: "print-frame" }, [
      buildPrintThumb(frame),
      el("figcaption", {}, [
        el("strong", { text: number + "  " + frame.title }),
        el("span", { text: meta }),
        frame.desc ? el("p", { text: frame.desc }) : null
      ])
    ]);
  }

  function buildPrintScene(scene, sceneIndex, ratio) {
    const frames = scene.frames.map(function (frame, frameIndex) {
      const number = sceneIndex + 1 + "." + (frameIndex + 1);
      return buildPrintFrame(frame, number);
    });
    const grid = el("div", { className: "print-frames" }, frames);
    grid.style.setProperty("--frame-ratio", ratio);
    const title = "Scene " + utils.pad(sceneIndex + 1) + ": " + scene.name;
    return el("section", { className: "print-scene" }, [
      el("h2", { text: title }),
      frames.length ? grid : el("p", { text: "No frames in this scene." })
    ]);
  }

  function renderPrint(target, project) {
    utils.clear(target);
    const ratio = SW.data.aspectRatio(project.aspect);
    target.append(
      el("h1", { text: project.title }),
      el("p", { className: "print-meta", text: summaryText(project) })
    );
    project.scenes.forEach(function (scene, index) {
      target.append(buildPrintScene(scene, index, ratio));
    });
    if (project.script.trim()) {
      target.append(el("section", { className: "print-script" }, [
        el("h2", { text: "Script" }),
        el("pre", { text: project.script })
      ]));
    }
  }

  SW.exporter = {
    summaryText: summaryText,
    downloadJson: downloadJson,
    downloadCsv: downloadCsv,
    renderPreview: renderPreview,
    renderPrint: renderPrint
  };
})(window.SW = window.SW || {});
