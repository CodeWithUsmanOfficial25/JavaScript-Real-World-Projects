// Welcome page: mobile menu, sticky nav and switching to the studio.
(function (SW) {
  const $ = SW.utils.$;
  const STUDIO_HASH = "#studio";
  const HOME_TITLE = document.title;

  function showStudio(visible) {
    $("site").hidden = visible;
    $("studio").hidden = !visible;
    document.body.classList.toggle("in-studio", visible);
    document.title = visible ? "SceneWeaver Studio" : HOME_TITLE;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }

  function syncRoute() {
    showStudio(window.location.hash === STUDIO_HASH);
    closeMenu();
  }

  function openStudio() {
    window.location.hash = STUDIO_HASH;
  }

  function closeMenu() {
    $("siteMenu").classList.remove("open");
    $("menuToggle").setAttribute("aria-expanded", "false");
    $("menuToggle").setAttribute("aria-label", "Open menu");
  }

  function toggleMenu() {
    const open = $("siteMenu").classList.toggle("open");
    $("menuToggle").setAttribute("aria-expanded", String(open));
    $("menuToggle").setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  function updateNavShadow() {
    $("siteNav").classList.toggle("scrolled", window.scrollY > 8);
  }

  function init() {
    document.querySelectorAll("[data-open-studio]").forEach(function (button) {
      button.addEventListener("click", openStudio);
    });
    $("menuToggle").addEventListener("click", toggleMenu);
    $("siteMenu").addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        closeMenu();
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
    window.addEventListener("scroll", updateNavShadow, { passive: true });
    window.addEventListener("hashchange", syncRoute);
    syncRoute();
    updateNavShadow();
  }

  SW.welcome = { init: init };
})(window.SW = window.SW || {});
