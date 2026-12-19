// Project model: constants, starter templates and input cleaning.
(function (SW) {
  const uid = SW.utils.uid;
  const clamp = SW.utils.clamp;

  const MAX_SCENES = 50;
  const MAX_FRAMES = 200;
  const MAX_IMAGE_CHARS = 600000;

  const SHOT_TYPES = [
    { name: "Extreme wide", code: "EWS" },
    { name: "Wide shot", code: "WS" },
    { name: "Medium shot", code: "MS" },
    { name: "Close-up", code: "CU" },
    { name: "Extreme close-up", code: "ECU" },
    { name: "Over the shoulder", code: "OTS" },
    { name: "POV", code: "POV" },
    { name: "Insert shot", code: "INS" },
    { name: "Aerial", code: "AER" }
  ];

  const MOVEMENTS = [
    "Static",
    "Slow push in",
    "Pull back",
    "Pan left",
    "Pan right",
    "Tilt up",
    "Tilt down",
    "Tracking",
    "Handheld",
    "Crane up",
    "Whip pan"
  ];

  const ASPECTS = [
    { value: "16:9", ratio: "16 / 9", label: "16:9 Widescreen" },
    { value: "2.39:1", ratio: "239 / 100", label: "2.39:1 Cinemascope" },
    { value: "4:3", ratio: "4 / 3", label: "4:3 Classic" },
    { value: "1:1", ratio: "1 / 1", label: "1:1 Square" },
    { value: "9:16", ratio: "9 / 16", label: "9:16 Vertical" }
  ];

  const COLORS = [
    { id: "none", label: "No colour" },
    { id: "ember", label: "Ember" },
    { id: "gold", label: "Gold" },
    { id: "sage", label: "Sage" },
    { id: "sky", label: "Sky" },
    { id: "plum", label: "Plum" }
  ];

  // Picture names. The photo links for them live in js/photos.js.
  const ART_KEYS = [
    "frame",
    "platform",
    "hand",
    "table",
    "reading",
    "lighthouse",
    "alarm",
    "wakeup",
    "pour",
    "sip",
    "pack",
    "rooftop",
    "glass",
    "crowd"
  ];

  const SHOT_NAMES = SHOT_TYPES.map(function (item) {
    return item.name;
  });
  const ASPECT_VALUES = ASPECTS.map(function (item) {
    return item.value;
  });
  const COLOR_IDS = COLORS.map(function (item) {
    return item.id;
  });

  function shotCode(name) {
    const match = SHOT_TYPES.find(function (item) {
      return item.name === name;
    });
    return match ? match.code : "FR";
  }

  function aspectRatio(value) {
    const match = ASPECTS.find(function (item) {
      return item.value === value;
    });
    return match ? match.ratio : "16 / 9";
  }

  // ---- Cleaning helpers (used for saved data, imports and edits) ----

  function cleanId(value, prefix) {
    const valid = typeof value === "string" && /^[\w-]{1,60}$/.test(value);
    return valid ? value : uid(prefix);
  }

  function cleanText(value, max, fallback) {
    const text = typeof value === "string" ? value.slice(0, max) : "";
    return text.trim() ? text : fallback;
  }

  function pickAllowed(value, allowed, fallback) {
    return allowed.indexOf(value) === -1 ? fallback : value;
  }

  function cleanDuration(value) {
    const seconds = Math.round(Number(value));
    if (!Number.isFinite(seconds)) {
      return 3;
    }
    return clamp(seconds, 1, 120);
  }

  function cleanImage(value) {
    const pattern = /^data:image\/(jpeg|png|webp|gif);base64,/;
    const valid = typeof value === "string" && pattern.test(value);
    return valid && value.length <= MAX_IMAGE_CHARS ? value : "";
  }

  function cleanTime(value) {
    return Number.isFinite(value) ? value : Date.now();
  }

  function pickId(value, prefix, fresh) {
    return fresh ? uid(prefix) : cleanId(value, prefix);
  }

  function cleanFrame(raw, fresh) {
    const source = raw && typeof raw === "object" ? raw : {};
    return {
      id: pickId(source.id, "frame", fresh),
      title: cleanText(source.title, 70, "Untitled frame"),
      shot: pickAllowed(source.shot, SHOT_NAMES, "Medium shot"),
      move: pickAllowed(source.move, MOVEMENTS, "Static"),
      desc: cleanText(source.desc, 500, ""),
      duration: cleanDuration(source.duration),
      color: pickAllowed(source.color, COLOR_IDS, "none"),
      image: cleanImage(source.image),
      art: pickAllowed(source.art, ART_KEYS, "frame")
    };
  }

  function cleanList(value, limit) {
    return Array.isArray(value) ? value.slice(0, limit) : [];
  }

  function cleanScene(raw, fresh) {
    const source = raw && typeof raw === "object" ? raw : {};
    const frames = cleanList(source.frames, MAX_FRAMES);
    return {
      id: pickId(source.id, "scene", fresh),
      name: cleanText(source.name, 60, "Untitled scene"),
      frames: frames.map(function (frame) {
        return cleanFrame(frame, fresh);
      })
    };
  }

  function cleanScenes(value, fresh) {
    const scenes = cleanList(value, MAX_SCENES).map(function (scene) {
      return cleanScene(scene, fresh);
    });
    return scenes.length ? scenes : [cleanScene({ name: "Scene 1" }, true)];
  }

  function cleanProject(raw, fresh) {
    const source = raw && typeof raw === "object" ? raw : {};
    const script = typeof source.script === "string" ? source.script : "";
    return {
      id: pickId(source.id, "project", fresh),
      title: cleanText(source.title, 80, "Untitled project"),
      aspect: pickAllowed(source.aspect, ASPECT_VALUES, "16:9"),
      script: script.slice(0, 200000),
      scenes: cleanScenes(source.scenes, fresh),
      createdAt: cleanTime(source.createdAt),
      updatedAt: cleanTime(source.updatedAt)
    };
  }

  // ---- Creating new things ----

  function createFrame(fields) {
    return cleanFrame(Object.assign({}, fields, { id: "" }), true);
  }

  function createScene(name, frames) {
    return {
      id: uid("scene"),
      name: cleanText(name, 60, "Untitled scene"),
      frames: (frames || []).map(createFrame)
    };
  }

  // ---- Starter templates ----

  function shot(title, shotType, move, desc, duration, art) {
    return {
      title: title,
      shot: shotType,
      move: move,
      desc: desc,
      duration: duration,
      art: art
    };
  }

  const TEMPLATES = [
    {
      id: "film",
      art: "platform",
      name: "Short film",
      summary: "Three scenes and five frames to explore.",
      title: "The Last Light",
      scenes: [
        {
          name: "The arrival",
          frames: [
            shot(
              "Empty platform at dusk",
              "Extreme wide",
              "Slow push in",
              "A lone figure steps off the last train. Orange light " +
              "spills across the empty platform.",
              6,
              "platform"
            ),
            shot(
              "Her hand on the case",
              "Close-up",
              "Static",
              "Knuckles tight on a worn leather suitcase. She hesitates " +
              "before moving.",
              3,
              "hand"
            )
          ]
        },
        {
          name: "The letter",
          frames: [
            shot(
              "Kitchen table",
              "Medium shot",
              "Static",
              "An unopened letter sits beside a cold cup of tea. Dust " +
              "floats in the window light.",
              4,
              "table"
            ),
            shot(
              "Reading",
              "Over the shoulder",
              "Slow push in",
              "She reads. We only see the first line: You came back.",
              5,
              "reading"
            )
          ]
        },
        {
          name: "The departure",
          frames: [
            shot(
              "Lighthouse door",
              "Wide shot",
              "Tracking",
              "She walks toward the lighthouse as the sun drops behind " +
              "it.",
              7,
              "lighthouse"
            )
          ]
        }
      ]
    },
    {
      id: "ad",
      art: "pour",
      name: "30 second ad",
      summary: "Hook, product and call to action.",
      title: "Morning Brew, 30s spot",
      scenes: [
        {
          name: "Hook",
          frames: [
            shot(
              "Alarm clock",
              "Insert shot",
              "Static",
              "A hand slams the snooze button at 6:00.",
              2,
              "alarm"
            ),
            shot(
              "Slow wake up",
              "Medium shot",
              "Pan right",
              "Our hero drags herself toward the kitchen.",
              4,
              "wakeup"
            )
          ]
        },
        {
          name: "Product",
          frames: [
            shot(
              "The pour",
              "Extreme close-up",
              "Tilt down",
              "Coffee streams into a white mug, steam rising.",
              4,
              "pour"
            ),
            shot(
              "First sip",
              "Close-up",
              "Slow push in",
              "Her eyes open. The day begins.",
              4,
              "sip"
            )
          ]
        },
        {
          name: "Call to action",
          frames: [
            shot(
              "Pack shot",
              "Wide shot",
              "Static",
              "Bag, mug and tagline on a sunlit counter.",
              5,
              "pack"
            )
          ]
        }
      ]
    },
    {
      id: "music",
      art: "rooftop",
      name: "Music video",
      summary: "A verse and a chorus to build on.",
      title: "Neon Static",
      scenes: [
        {
          name: "Verse one",
          frames: [
            shot(
              "Rooftop at night",
              "Wide shot",
              "Crane up",
              "The singer stands alone above a glowing city.",
              8,
              "rooftop"
            ),
            shot(
              "Lyrics on glass",
              "Close-up",
              "Handheld",
              "Reflections of neon signs slide across her face.",
              5,
              "glass"
            )
          ]
        },
        {
          name: "Chorus",
          frames: [
            shot(
              "Crowd rush",
              "Extreme wide",
              "Whip pan",
              "The street fills with dancers, all moving as one.",
              4,
              "crowd"
            )
          ]
        }
      ]
    },
    {
      id: "blank",
      art: "frame",
      name: "Blank board",
      summary: "One empty scene, ready for your idea.",
      title: "Untitled project",
      scenes: [{ name: "Scene 1", frames: [] }]
    }
  ];

  function createProject(templateId) {
    const found = TEMPLATES.find(function (item) {
      return item.id === templateId;
    });
    const template = found || TEMPLATES[TEMPLATES.length - 1];
    const now = Date.now();
    return {
      id: uid("project"),
      title: template.title,
      aspect: "16:9",
      script: "",
      scenes: template.scenes.map(function (scene) {
        return createScene(scene.name, scene.frames);
      }),
      createdAt: now,
      updatedAt: now
    };
  }

  SW.data = {
    MAX_SCENES: MAX_SCENES,
    MAX_FRAMES: MAX_FRAMES,
    SHOT_TYPES: SHOT_TYPES,
    MOVEMENTS: MOVEMENTS,
    ASPECTS: ASPECTS,
    COLORS: COLORS,
    ART_KEYS: ART_KEYS,
    TEMPLATES: TEMPLATES,
    shotCode: shotCode,
    aspectRatio: aspectRatio,
    cleanFrame: cleanFrame,
    cleanScene: cleanScene,
    cleanProject: cleanProject,
    cleanText: cleanText,
    createFrame: createFrame,
    createScene: createScene,
    createProject: createProject
  };
})(window.SW = window.SW || {});
