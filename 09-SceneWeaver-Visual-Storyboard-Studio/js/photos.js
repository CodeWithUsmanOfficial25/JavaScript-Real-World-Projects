// Photo links. Images load directly from the Pexels CDN.
(function (SW) {
  const BASE = "https://images.pexels.com/photos/";

  const PHOTO_IDS = {
    hero: 12633475,
    storyboard: 8035294,
    camera: 17112938,
    script: 9809834,
    performance: 8254900,
    coffee: 18715887
  };

  const ART_MAP = {
    frame: "storyboard",
    platform: "storyboard",
    hand: "camera",
    table: "script",
    reading: "script",
    lighthouse: "performance",
    alarm: "coffee",
    wakeup: "camera",
    pour: "coffee",
    sip: "coffee",
    pack: "camera",
    rooftop: "performance",
    glass: "camera",
    crowd: "performance"
  };

  function url(key, width) {
    const photoKey = ART_MAP[key] || key;
    const photoId = PHOTO_IDS[photoKey] || PHOTO_IDS.storyboard;
    const size = width || 800;

    return BASE + photoId + "/pexels-photo-" + photoId
      + ".jpeg?auto=compress&cs=tinysrgb&w=" + size;
  }

  function prepare(image, key, width) {
    image.classList.add("photo");
    image.alt = image.alt || "";
    image.loading = "lazy";
    image.decoding = "async";
    image.draggable = false;

    image.addEventListener("error", function () {
      image.removeAttribute("src");
      image.classList.add("photo-failed");
    }, { once: true });

    image.src = url(key, width);
  }

  function image(key, width) {
    const element = document.createElement("img");
    prepare(element, key, width);
    return element;
  }

  function fill(root) {
    root.querySelectorAll("img[data-photo]").forEach(function (element) {
      const width = Number(element.dataset.width) || 800;
      prepare(element, element.dataset.photo, width);
    });
  }

  SW.photos = {
    url: url,
    image: image,
    fill: fill
  };

  fill(document);
})(window.SW = window.SW || {});
