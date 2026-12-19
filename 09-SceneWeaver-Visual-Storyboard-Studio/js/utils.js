// Small helpers shared by every other file.
(function (SW) {
  function $(id) {
    return document.getElementById(id);
  }

  function uid(prefix) {
    const random = Math.random().toString(36).slice(2, 8);
    return prefix + "_" + Date.now().toString(36) + random;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function pad(number) {
    return String(number).padStart(2, "0");
  }

  function formatDuration(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return minutes + ":" + pad(seconds);
  }

  function countWords(text) {
    const matches = text.trim().match(/\S+/g);
    return matches ? matches.length : 0;
  }

  function plural(count, word) {
    const suffix = count === 1 ? "" : "s";
    return count + " " + word + suffix;
  }

  function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function slugify(text) {
    const slug = text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return slug || "storyboard";
  }

  function csvCell(value) {
    let text = String(value === undefined ? "" : value);
    if (/^[=+\-@\t\r]/.test(text)) {
      text = "'" + text;
    }
    return '"' + text.replace(/"/g, '""') + '"';
  }

  function setAttributes(node, attrs) {
    Object.keys(attrs).forEach(function (name) {
      node.setAttribute(name, attrs[name]);
    });
  }

  function addListeners(node, listeners) {
    Object.keys(listeners).forEach(function (name) {
      node.addEventListener(name, listeners[name]);
    });
  }

  // Builds a DOM node. Text is always set with textContent, never HTML.
  function el(tag, options, children) {
    const settings = options || {};
    const node = document.createElement(tag);
    if (settings.className) {
      node.className = settings.className;
    }
    if (settings.text !== undefined) {
      node.textContent = settings.text;
    }
    if (settings.attrs) {
      setAttributes(node, settings.attrs);
    }
    if (settings.on) {
      addListeners(node, settings.on);
    }
    (children || []).forEach(function (child) {
      if (child) {
        node.append(child);
      }
    });
    return node;
  }

  function clear(node) {
    node.replaceChildren();
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type: type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  SW.utils = {
    $: $,
    uid: uid,
    clamp: clamp,
    pad: pad,
    formatDuration: formatDuration,
    countWords: countWords,
    plural: plural,
    formatDate: formatDate,
    slugify: slugify,
    csvCell: csvCell,
    el: el,
    clear: clear,
    downloadFile: downloadFile
  };
})(window.SW = window.SW || {});
