(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const data = window.CampusData;
  const state = {role:localStorage.getItem("campus-role") || "student", page:"overview"};
  const dialog = $("#detailDialog");
  const toast = (message) => {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("show");
    window.setTimeout(() => node.classList.remove("show"), 2300);
  };

  function showPage(page) {
    state.page = page;
    $$(".page").forEach((node) => node.classList.toggle("active-page", node.id === `page-${page}`));
    $$(".nav-link").forEach((node) => node.classList.toggle("active", node.dataset.page === page));
    $("#mainNav").classList.remove("open");
    window.scrollTo({top:0,behavior:"smooth"});
  }

  function openDetail(title, description, eyebrow = "CAMPUSSPHERE") {
    $("#dialogTitle").textContent = title;
    $("#dialogDescription").textContent = description;
    $("#dialogEyebrow").textContent = eyebrow;
    $("#dialogContent").innerHTML = '<ul class="detail-list"><li>Frontend preview with sample campus information</li><li>Changes are stored locally where applicable</li><li>Backend services can be integrated in the next development phase</li></ul>';
    dialog.showModal();
  }

  function renderList(target, items, type) {
    $(target).innerHTML = items.map((item) => {
      const [number,title,description,symbol,details] = item;
      return `<button class="${type}-card" data-detail-title="${title}" data-detail-description="${details}"><span class="module-number">${number} / CAMPUS</span><span class="module-symbol">${symbol}</span><h3>${title}</h3><p>${description}</p></button>`;
    }).join("");
  }

  function render() {
    $("#noticeList").innerHTML = data.notices.map((item) => `<article class="notice-item"><span class="notice-date">${item.date}</span><div><strong>${item.title}</strong><p>${item.text}</p></div><span class="notice-arrow">↗</span></article>`).join("");
    $("#eventList").innerHTML = data.events.map((item) => `<article class="event-row"><span>${item.date}</span><h4>${item.title}</h4><p>${item.text}</p></article>`).join("");
    renderList("#academicModules", state.role === "admin" ? data.admin : data.academics, "module");
    renderList("#resourceModules", data.resources, "resource");
    updateRole();
    renderList("#academicModules", state.role === "admin" ? data.admin : data.academics, "module");
  }

  function updateRole() {
    const isAdmin = state.role === "admin";
    $("#roleLabel").textContent = isAdmin ? "Admin portal" : "Student portal";
    const academicHeading = $("#page-academics .page-intro h2");
    const academicDescription = $("#page-academics .page-intro > p:last-child");
    academicHeading.innerHTML = isAdmin ? "Campus <em>operations.</em>" : "Academic <em>life.</em>";
    academicDescription.textContent = isAdmin ? "Manage students, faculty, courses and essential campus operations." : "Everything you need to navigate your academic experience.";
    $("#welcomeTitle").innerHTML = isAdmin ? "Shape the<br><em>campus.</em>" : "Make today<br><em>count.</em>";
    $("#welcomeText").textContent = isAdmin ? "Welcome back. Your campus operations overview is ready." : "Good to see you, Usman. Your campus life, all in one place.";
    $("#profileButton").textContent = isAdmin ? "AD" : "UE";
    $("#roleSwitch").setAttribute("aria-label", `Switch to ${isAdmin ? "student" : "admin"} portal`);
  }

  document.addEventListener("click", (event) => {
    const pageButton = event.target.closest("[data-page]");
    const detailButton = event.target.closest("[data-detail-title]");
    if (pageButton) showPage(pageButton.dataset.page);
    if (detailButton) openDetail(detailButton.dataset.detailTitle, detailButton.dataset.detailDescription);
  });

  $("#enterCampus").addEventListener("click", () => {
    document.body.classList.add("curtain-open");
    $("#appShell").setAttribute("aria-hidden","false");
  });
  $("#roleSwitch").addEventListener("click", () => {
    state.role = state.role === "student" ? "admin" : "student";
    localStorage.setItem("campus-role",state.role);
    updateRole();
    renderList("#academicModules", state.role === "admin" ? data.admin : data.academics, "module");
    toast(`Switched to ${state.role} portal preview`);
  });
  $("#mobileMenu").addEventListener("click", () => $("#mainNav").classList.toggle("open"));
  $("#notificationButton").addEventListener("click", () => openDetail("Campus notifications","You are all caught up. New campus updates will appear here.","NOTIFICATIONS"));
  $("#profileButton").addEventListener("click", () => openDetail(state.role === "admin" ? "Admin profile" : "Student profile","This is a sample profile preview. Account management will be connected to the backend later.","YOUR PROFILE"));
  $("#dialogClose").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  render();
})();
