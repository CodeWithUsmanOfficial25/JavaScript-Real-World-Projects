(() => {
  "use strict";

  const store = window.TimeStore;
  const data = store.get();
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const today = () => new Date().toISOString().slice(0, 10);
  const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
  const formatMinutes = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return hours ? `${hours}h ${rest}m` : `${rest}m`;
  };
  const formatClock = (date) => date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const toast = (message) => {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove("show"), 2400);
  };

  let activePage = "overview";
  let trackerInterval = null;
  let trackerStartedAt = null;
  let focusInterval = null;
  let focusRemaining = 25 * 60;
  let focusTotal = 25 * 60;
  let focusRunning = false;
  let focusStartedAt = null;
  let focusMode = 25;
  let editingTaskId = null;

  function showPage(page) {
    activePage = page;
    $$(".page").forEach((node) => node.classList.toggle("active", node.id === `page-${page}`));
    $$(".nav-link").forEach((node) => node.classList.toggle("active", node.dataset.page === page));
    $("#pageCrumb").textContent = page.toUpperCase();
    $("#sidebar").classList.remove("open");
    $(".site-header").classList.remove("menu-open");
    if (page === "planner") renderPlanner();
    if (page === "world") renderWorld();
    if (page === "insights") renderInsights();
    if (page === "overview") renderOverview();
  }

  function renderHeader() {
    $("#todayLabel").textContent = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }).toUpperCase();
    $("#plannerDate").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  }

  function renderOverview() {
    const tasks = data.tasks.filter((task) => task.date === today());
    const completed = tasks.filter((task) => task.completed).length;
    const focusMinutes = data.focusSessions.filter((session) => session.date === today()).reduce((sum, session) => sum + session.minutes, 0);
    const trackedMinutes = data.activities.filter((item) => item.date === today()).reduce((sum, item) => sum + item.minutes, 0);
    $("#focusStat").textContent = formatMinutes(focusMinutes);
    $("#trackedStat").textContent = formatMinutes(trackedMinutes);
    $("#completedStat").textContent = String(completed);
    $("#plannedStat").textContent = String(tasks.length);
    $("#focusTodayTotal").textContent = `${focusMinutes} min`;
    $("#todayTimeline").innerHTML = tasks.length ? tasks.sort((a, b) => a.time.localeCompare(b.time)).map((task) => `
      <div class="timeline-item"><span class="timeline-time">${escapeHTML(task.time)}</span><span class="timeline-dot"></span>
      <div><div class="timeline-title">${escapeHTML(task.title)}</div><div class="timeline-meta">${escapeHTML(task.category)} · ${task.duration} min</div></div>
      <span class="timeline-meta">${task.completed ? "DONE" : "PLANNED"}</span></div>`).join("") : '<div class="timeline-empty">Your day is open. Add a task in the planner to give it direction.</div>';
  }

  function renderPlanner() {
    const hours = Array.from({ length: 16 }, (_, index) => index + 6);
    $("#plannerHours").innerHTML = hours.map((hour) => {
      const time = `${String(hour).padStart(2, "0")}:00`;
      const tasks = data.tasks.filter((task) => task.date === today() && Number(task.time.slice(0, 2)) === hour);
      const taskHTML = tasks.map((task) => `
        <div class="task-block ${task.completed ? "completed" : ""}">
          <div><div class="task-name">${escapeHTML(task.title)}</div><div class="task-detail">${escapeHTML(task.category)} · ${task.duration} min · ${escapeHTML(task.time)}</div></div>
          <div class="task-actions"><button class="mini-action" data-task-action="toggle" data-id="${task.id}" aria-label="Toggle task completion">${task.completed ? "Undo" : "Done"}</button><button class="mini-action" data-task-action="edit" data-id="${task.id}" aria-label="Edit task">Edit</button><button class="mini-action" data-task-action="delete" data-id="${task.id}" aria-label="Delete task">×</button></div>
        </div>`).join("");
      return `<div class="hour-row"><div class="hour-label">${time}</div><div class="hour-slot">${taskHTML}</div></div>`;
    }).join("");
  }

  function openTaskDialog(task = null) {
    editingTaskId = task?.id || null;
    $("#taskDialogTitle").textContent = task ? "Edit task" : "Add a task";
    $("#taskId").value = task?.id || "";
    $("#taskTitle").value = task?.title || "";
    $("#taskDate").value = task?.date || today();
    $("#taskTime").value = task?.time || "09:00";
    $("#taskDuration").value = String(task?.duration || 60);
    $("#taskCategory").value = task?.category || "Work";
    $("#taskDialog").showModal();
  }

  function saveTask(event) {
    event.preventDefault();
    const title = $("#taskTitle").value.trim();
    if (!title) return;
    const task = {
      id: editingTaskId || uid(),
      title,
      date: $("#taskDate").value,
      time: $("#taskTime").value,
      duration: Number($("#taskDuration").value),
      category: $("#taskCategory").value,
      completed: editingTaskId ? data.tasks.find((item) => item.id === editingTaskId)?.completed || false : false
    };
    if (!task.date || !task.time || !Number.isFinite(task.duration)) return toast("Please complete all task details.");
    const index = data.tasks.findIndex((item) => item.id === task.id);
    if (index >= 0) data.tasks[index] = task;
    else data.tasks.push(task);
    store.save();
    $("#taskDialog").close();
    renderPlanner();
    renderOverview();
    toast(index >= 0 ? "Task updated." : "Task added to your planner.");
  }

  function handleTaskAction(event) {
    const button = event.target.closest("[data-task-action]");
    if (!button) return;
    const task = data.tasks.find((item) => item.id === button.dataset.id);
    if (!task) return;
    if (button.dataset.taskAction === "toggle") task.completed = !task.completed;
    if (button.dataset.taskAction === "edit") return openTaskDialog(task);
    if (button.dataset.taskAction === "delete") {
      if (!confirm(`Delete "${task.title}"?`)) return;
      data.tasks = data.tasks.filter((item) => item.id !== task.id);
    }
    store.save();
    renderPlanner();
    renderOverview();
  }

  function startTracker(event) {
    event.preventDefault();
    if (trackerStartedAt) {
      const name = $("#activityName").value.trim() || "Untitled activity";
      const minutes = Math.max(1, Math.round((Date.now() - trackerStartedAt) / 60000));
      data.activities.unshift({ id: uid(), name, minutes, date: today(), endedAt: new Date().toISOString() });
      store.save();
      trackerStartedAt = null;
      clearInterval(trackerInterval);
      trackerInterval = null;
      $("#trackerStart").textContent = "Start timer";
      $("#trackerStatus").textContent = "Activity saved to your log.";
      $("#trackerClock").textContent = "00:00:00";
      $("#activityName").disabled = false;
      renderActivityLog();
      renderOverview();
      toast("Activity saved.");
      return;
    }
    if (!$("#activityName").value.trim()) return toast("Enter an activity name first.");
    trackerStartedAt = Date.now();
    $("#activityName").disabled = true;
    $("#trackerStart").textContent = "Stop & save";
    $("#trackerStatus").textContent = "Timer running. Stay with your task.";
    trackerInterval = setInterval(updateTrackerClock, 1000);
    updateTrackerClock();
  }

  function updateTrackerClock() {
    if (!trackerStartedAt) return;
    const seconds = Math.floor((Date.now() - trackerStartedAt) / 1000);
    $("#trackerClock").textContent = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map((part) => String(part).padStart(2, "0")).join(":");
  }

  function renderActivityLog() {
    const items = data.activities.filter((item) => item.date === today());
    $("#logCount").textContent = String(items.length);
    $("#activityLog").innerHTML = items.length ? items.map((item) => `<div class="activity-item"><div><strong>${escapeHTML(item.name)}</strong><small>${new Date(item.endedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small></div><span class="activity-duration">${item.minutes} min</span></div>`).join("") : '<div class="empty-state">No tracked activities yet.</div>';
  }

  function setFocusMode(minutes) {
    if (focusRunning) return toast("Pause or finish your current session first.");
    focusMode = minutes;
    focusTotal = minutes * 60;
    focusRemaining = focusTotal;
    $$(".mode-button").forEach((button) => button.classList.toggle("active", Number(button.dataset.minutes) === minutes));
    renderFocusClock();
  }

  function renderFocusClock() {
    const minutes = Math.floor(focusRemaining / 60);
    const seconds = focusRemaining % 60;
    $("#focusTime").textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    $("#focusLabel").textContent = focusRunning ? "SESSION IN PROGRESS" : "READY TO FOCUS";
    $("#focusProgress").style.strokeDashoffset = String(729 * (1 - focusRemaining / focusTotal));
    $("#focusStart").textContent = focusRunning ? "Pause session" : (focusRemaining < focusTotal ? "Resume session" : "Start session");
  }

  function toggleFocus() {
    if (focusRunning) {
      clearInterval(focusInterval);
      focusRunning = false;
      renderFocusClock();
      return;
    }
    if (focusRemaining <= 0) return;
    if (!focusStartedAt) focusStartedAt = Date.now();
    focusRunning = true;
    renderFocusClock();
    focusInterval = setInterval(() => {
      focusRemaining -= 1;
      renderFocusClock();
      if (focusRemaining <= 0) completeFocus();
    }, 1000);
  }

  function completeFocus() {
    clearInterval(focusInterval);
    focusRunning = false;
    const minutes = Math.round(focusTotal / 60);
    data.focusSessions.push({ id: uid(), date: today(), minutes, task: $("#focusTask").value.trim() || "Focus session", completedAt: new Date().toISOString() });
    store.save();
    focusRemaining = 0;
    focusStartedAt = null;
    renderFocusClock();
    renderOverview();
    $("#focusMessage").textContent = "Session complete. Take a moment before your next task.";
    toast("Focus session completed. Great work!");
  }

  function resetFocus() {
    clearInterval(focusInterval);
    focusRunning = false;
    focusStartedAt = null;
    focusRemaining = focusTotal;
    renderFocusClock();
    $("#focusMessage").textContent = "Your session is saved when the timer completes.";
  }

  function renderWorld() {
    $("#worldGrid").innerHTML = data.zones.map((zone) => {
      let city = zone.split("/").pop().replaceAll("_", " ");
      try { city = new Intl.DisplayNames(["en"], { type: "region" }).of(zone.split("/")[0]) + " · " + city; } catch {}
      return `<article class="world-card" data-zone="${escapeHTML(zone)}"><button class="remove-zone" data-remove-zone="${escapeHTML(zone)}" aria-label="Remove city">×</button><div class="world-city">${escapeHTML(city)}</div><div class="world-zone">${escapeHTML(zone.replaceAll("_", " "))}</div><div class="world-time" data-clock-zone="${escapeHTML(zone)}">--:--:--</div><div class="world-date" data-date-zone="${escapeHTML(zone)}"></div></article>`;
    }).join("");
    updateWorldClocks();
  }

  function updateWorldClocks() {
    $$("[data-clock-zone]").forEach((node) => {
      const zone = node.dataset.clockZone;
      try {
        const now = new Date();
        node.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
        $(`[data-date-zone="${CSS.escape(zone)}"]`).textContent = new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", month: "short", day: "numeric" }).format(now);
      } catch { node.textContent = "Invalid time zone"; }
    });
  }

  function renderInsights() {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    const sessions = data.focusSessions.filter((item) => new Date(`${item.date}T00:00:00`) >= new Date(start.toDateString()));
    const activities = data.activities.filter((item) => new Date(`${item.date}T00:00:00`) >= new Date(start.toDateString()));
    const focusTotal = sessions.reduce((sum, item) => sum + item.minutes, 0);
    const trackedTotal = activities.reduce((sum, item) => sum + item.minutes, 0);
    const completed = data.tasks.filter((item) => item.completed).length;
    const rate = data.tasks.length ? Math.round(completed / data.tasks.length * 100) : 0;
    $("#weekFocus").textContent = formatMinutes(focusTotal);
    $("#weekTracked").textContent = formatMinutes(trackedTotal);
    $("#completionRate").textContent = `${rate}%`;
    drawFocusChart();
    const categories = {};
    activities.forEach((item) => { categories[item.name] = (categories[item.name] || 0) + item.minutes; });
    const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const max = sorted[0]?.[1] || 1;
    $("#categoryBreakdown").innerHTML = sorted.length ? sorted.map(([name, minutes]) => `<div class="breakdown-row"><span title="${escapeHTML(name)}">${escapeHTML(name.slice(0, 12))}</span><div class="bar-track"><div class="bar-fill" style="width:${minutes / max * 100}%"></div></div><strong>${minutes}m</strong></div>`).join("") : '<div class="empty-state">Track a few activities to see your time distribution.</div>';
  }

  function drawFocusChart() {
    const canvas = $("#focusChart");
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, rect.width * ratio);
    canvas.height = Math.max(1, rect.height * ratio);
    ctx.scale(ratio, ratio);
    const width = rect.width, height = rect.height;
    const pad = { top: 18, right: 12, bottom: 28, left: 34 };
    const values = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const key = date.toISOString().slice(0, 10);
      return data.focusSessions.filter((item) => item.date === key).reduce((sum, item) => sum + item.minutes, 0);
    });
    const max = Math.max(60, ...values);
    ctx.font = "10px DM Mono";
    ctx.fillStyle = "#71819a";
    ctx.strokeStyle = "rgba(150,170,205,.12)";
    for (let i = 0; i < 4; i++) {
      const y = pad.top + (height - pad.top - pad.bottom) * i / 3;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(width - pad.right, y); ctx.stroke();
      ctx.fillText(`${Math.round(max * (3 - i) / 3)}m`, 0, y + 3);
    }
    const gap = (width - pad.left - pad.right) / 7;
    values.forEach((value, index) => {
      const barHeight = (height - pad.top - pad.bottom) * value / max;
      const x = pad.left + gap * index + gap * .23;
      const y = height - pad.bottom - barHeight;
      const gradient = ctx.createLinearGradient(0, y, 0, height - pad.bottom);
      gradient.addColorStop(0, "#82e6dc"); gradient.addColorStop(1, "#839eff");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, gap * .54, Math.max(2, barHeight), 5);
      else ctx.rect(x, y, gap * .54, Math.max(2, barHeight));
      ctx.fill();
      const date = new Date(); date.setDate(date.getDate() - (6 - index));
      ctx.fillStyle = "#71819a";
      ctx.fillText(date.toLocaleDateString(undefined, { weekday: "short" }), x - 3, height - 7);
    });
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = `time-intelligence-backup-${today()}.json`;
    link.click(); URL.revokeObjectURL(url);
    toast("Your data export is ready.");
  }

  function resetData() {
    if (!confirm("This will permanently delete all Time Intelligence data stored in this browser. Continue?")) return;
    store.reset();
    location.reload();
  }

  function bindEvents() {
    $$(".nav-link").forEach((button) => button.addEventListener("click", () => showPage(button.dataset.page)));
    $$("[data-go]").forEach((button) => button.addEventListener("click", () => showPage(button.dataset.go)));
    $("#menuToggle").addEventListener("click", () => $(".site-header").classList.toggle("menu-open"));
    $(".profile-dot").addEventListener("click", () => showPage("settings"));
    $$(".stat-card, .world-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--rx", `${-y * 7}deg`);
        card.style.setProperty("--ry", `${x * 7}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
    $("#addTaskBtn").addEventListener("click", () => openTaskDialog());
    $("#todayBtn").addEventListener("click", () => { $("#plannerDate").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }); renderPlanner(); });
    $("#taskForm").addEventListener("submit", saveTask);
    $("#plannerHours").addEventListener("click", handleTaskAction);
    $("#trackerForm").addEventListener("submit", startTracker);
    $("#focusStart").addEventListener("click", toggleFocus);
    $("#focusReset").addEventListener("click", resetFocus);
    $$(".mode-button").forEach((button) => button.addEventListener("click", () => setFocusMode(Number(button.dataset.minutes))));
    $("#addZoneBtn").addEventListener("click", () => $("#zoneDialog").showModal());
    $("#zoneForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const zone = $("#zoneSelect").value;
      if (data.zones.includes(zone)) return toast("That city is already on your clock.");
      data.zones.push(zone); store.save(); $("#zoneDialog").close(); renderWorld(); toast("City added.");
    });
    $("#worldGrid").addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove-zone]");
      if (!button) return;
      if (data.zones.length <= 1) return toast("Keep at least one city on your world clock.");
      data.zones = data.zones.filter((zone) => zone !== button.dataset.removeZone);
      store.save(); renderWorld();
    });
    $$("[data-close]").forEach((button) => button.addEventListener("click", () => $(`#${button.dataset.close}`).close()));
    $("#exportData").addEventListener("click", exportData);
    $("#resetData").addEventListener("click", resetData);
    $("#displayName").value = data.settings.name;
    $("#weekStart").value = data.settings.weekStart;
    $("#displayName").addEventListener("change", (event) => { data.settings.name = event.target.value.trim().slice(0, 30) || "User"; store.save(); toast("Name updated."); });
    $("#weekStart").addEventListener("change", (event) => { data.settings.weekStart = event.target.value; store.save(); toast("Calendar preference saved."); });
    window.addEventListener("resize", () => { if (activePage === "insights") drawFocusChart(); });
  }

  function tick() {
    const now = new Date();
    $("#heroClock").textContent = formatClock(now);
    $("#heroTimezone").textContent = Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll("_", " ");
    if (activePage === "world") updateWorldClocks();
  }

  function init() {
    renderHeader();
    bindEvents();
    renderOverview();
    renderActivityLog();
    renderFocusClock();
    renderWorld();
    tick();
    setInterval(tick, 1000);
    setInterval(renderHeader, 60000);
  }

  init();
})();