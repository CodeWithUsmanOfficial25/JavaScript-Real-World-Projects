
const STORAGE_KEY = "ecotrack-demo-v2";

const activityTypes = {
    transport: { label: "Transport", icon: "↗", unit: "km" },
    electricity: { label: "Electricity", icon: "ϟ", unit: "kWh" },
    water: { label: "Water", icon: "◈", unit: "L" },
    waste: { label: "Waste", icon: "♻", unit: "kg" },
    food: { label: "Food", icon: "❋", unit: "meals" }
};

const demoRows = [
    ["transport", 12, "Public transport"],
    ["electricity", 4.2, "Home electricity"],
    ["water", 95, "Household water"],
    ["waste", 0.8, "Recycling and waste"],
    ["food", 2, "Plant-based meals"],
    ["transport", 8, "Cycling commute"],
    ["electricity", 3.8, "Home electricity"],
    ["water", 110, "Household water"],
    ["waste", 1.1, "Household waste"],
    ["food", 1, "Plant-based meals"],
    ["transport", 16, "Public transport"],
    ["electricity", 4.5, "Home electricity"],
    ["water", 88, "Household water"],
    ["waste", 0.7, "Recycling and waste"],
    ["food", 2, "Plant-based meals"]
];

function dateOffset(daysAgo) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString().slice(0, 10);
}

function makeDemoData() {
    return demoRows.map((row, index) => ({
        id: `demo-${index + 1}`,
        type: row[0],
        amount: row[1],
        note: row[2],
        date: dateOffset(14 - index),
        demo: true
    }));
}

function loadActivities() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length) return parsed;
        }
    } catch (error) {
        console.warn("EcoTrack local data could not be read.", error);
    }

    const seeded = makeDemoData();
    saveActivities(seeded);
    return seeded;
}

function saveActivities(rows) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
}

let activities = loadActivities();
let currentPage = "overview";
let chartRange = 15;

const appView = document.querySelector("#app-view");
const pageName = document.querySelector("#page-name");

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function totals(rows = activities) {
    return rows.reduce((sum, item) => {
        const factor = {
            transport: 0.12,
            electricity: 0.42,
            water: 0.0003,
            waste: 0.55,
            food: 0.7
        }[item.type] || 0;

        sum[item.type] = (sum[item.type] || 0) + Number(item.amount);
        sum.carbon += Number(item.amount) * factor;
        return sum;
    }, {
        transport: 0,
        electricity: 0,
        water: 0,
        waste: 0,
        food: 0,
        carbon: 0
    });
}

function recentRows(limit = 5) {
    return [...activities]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, limit);
}

function formatDate(date) {
    return new Intl.DateTimeFormat("en", {
        day: "numeric",
        month: "short"
    }).format(new Date(`${date}T12:00:00`));
}

function formatNumber(value, digits = 1) {
    return Number(value || 0).toLocaleString("en", {
        maximumFractionDigits: digits
    });
}

function pageHeader(title, subtitle, action = "") {
    return `
        <div class="page-heading">
            <div>
                <span class="eyebrow">ECOTRACK WORKSPACE</span>
                <h1>${title}</h1>
                <p>${subtitle}</p>
            </div>
            ${action}
        </div>
    `;
}

function metricCard(title, value, unit, icon, color, note) {
    return `
        <article class="metric-card ${color}">
            <div class="metric-top">
                <span>${title}</span>
                <span class="metric-icon">${icon}</span>
            </div>
            <strong class="metric-value">${value} <small>${unit}</small></strong>
            <p>${note}</p>
            <span class="metric-change">● Demo estimate</span>
        </article>
    `;
}

function chartData(days = 15) {
    const sums = totals();
    return Array.from({ length: days }, (_, index) => {
        const date = dateOffset(days - index - 1);
        const dayRows = activities.filter(item => item.date === date);
        return {
            date,
            value: dayRows.reduce((sum, item) => {
                const factor = {
                    transport: 0.12,
                    electricity: 0.42,
                    water: 0.0003,
                    waste: 0.55,
                    food: 0.7
                }[item.type] || 0;
                return sum + Number(item.amount) * factor;
            }, 0)
        };
    });
}

function chartSVG(days = 15) {
    const data = chartData(days);
    const width = 720;
    const height = 220;
    const pad = { top: 14, right: 12, bottom: 34, left: 12 };
    const max = Math.max(1, ...data.map(item => item.value)) * 1.2;
    const points = data.map((item, index) => {
        const x = pad.left + index * (width - pad.left - pad.right) / (data.length - 1);
        const y = height - pad.bottom - (item.value / max) * (height - pad.top - pad.bottom);
        return { x, y, ...item };
    });
    const line = points.map((point, index) =>
        `${index ? "L" : "M"} ${point.x} ${point.y}`
    ).join(" ");
    const area = `${line} L ${points.at(-1).x} ${height - pad.bottom} L ${points[0].x} ${height - pad.bottom} Z`;

    const grid = [0, 1, 2, 3].map(index => {
        const y = pad.top + index * (height - pad.top - pad.bottom) / 3;
        return `<line class="chart-grid" x1="0" y1="${y}" x2="${width}" y2="${y}"/>`;
    }).join("");

    const dots = points.map((point, index) => `
        <circle class="chart-dot" cx="${point.x}" cy="${point.y}" r="4">
            <title>${formatDate(point.date)}: ${formatNumber(point.value, 2)} kg CO₂e</title>
        </circle>
        ${index % 3 === 0 || index === points.length - 1
            ? `<text class="chart-label" x="${point.x}" y="${height - 8}" text-anchor="middle">${formatDate(point.date)}</text>`
            : ""}
    `).join("");

    return `
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Estimated daily carbon trend for ${days} days">
            <defs>
                <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#56d7df" stop-opacity=".28"/>
                    <stop offset="100%" stop-color="#56d7df" stop-opacity="0"/>
                </linearGradient>
            </defs>
            ${grid}
            <path class="chart-area" d="${area}"/>
            <path class="chart-line" d="${line}"/>
            ${dots}
        </svg>
    `;
}

function activityRows(rows) {
    if (!rows.length) {
        return `<div class="empty-state">No activity records yet. Add your first activity above.</div>`;
    }

    return rows.map(item => {
        const type = activityTypes[item.type] || activityTypes.transport;
        return `
            <div class="activity-row">
                <span class="activity-symbol">${type.icon}</span>
                <div class="activity-info">
                    <strong>${escapeHTML(item.note || type.label)}</strong>
                    <small>${type.label} · ${formatDate(item.date)}</small>
                </div>
                <span class="activity-value">${formatNumber(item.amount)} ${type.unit}</span>
            </div>
        `;
    }).join("");
}

function overviewPage() {
    const sum = totals();
    const carbon = formatNumber(sum.carbon, 1);

    return `
        <section class="hero">
            <div class="hero-copy">
                <span class="status-pill"><span class="pulse-dot"></span> ENVIRONMENTAL INTELLIGENCE</span>
                <p class="eyebrow">YOUR PLANET. YOUR IMPACT.</p>
                <h1>Track Your Impact.<br><span>Shape The Future.</span></h1>
                <p class="hero-description">
                    Understand your environmental footprint, discover meaningful changes
                    and build a more sustainable routine — one activity at a time.
                </p>
                <div class="hero-actions">
                    <a class="primary-button" href="#activities">＋ Add an activity <span>↗</span></a>
                    <a class="secondary-button" href="#analytics">Explore analytics</a>
                </div>
                <div class="hero-caption"><span class="caption-line"></span> A smarter way to live sustainably</div>
            </div>
            <div class="island-scene" aria-label="Floating animated forest island">
                <div class="island-glow"></div>
                <div class="island-orbit"></div>
                <div class="island-orbit orbit-b"></div>
                <div class="island"></div>
                <div class="windmill windmill-one"></div>
                <div class="windmill windmill-two"></div>
                <span class="island-leaf leaf-a">✦</span>
                <span class="island-leaf leaf-b">✧</span>
                <span class="island-leaf leaf-c">✦</span>
                <div class="island-label">A LIVING ECOSYSTEM</div>
            </div>
        </section>

        <div class="section-heading">
            <div><span class="eyebrow">ENVIRONMENTAL OVERVIEW</span><h2>Your impact at a glance</h2></div>
            <span class="sample-label">15-day sample · Demo estimates</span>
        </div>
        <section class="metrics-grid">
            ${metricCard("Carbon footprint", carbon, "kg CO₂e", "◉", "carbon", "Estimated emissions")}
            ${metricCard("Water consumption", formatNumber(sum.water, 0), "Litres", "◈", "water", "Recorded water use")}
            ${metricCard("Energy usage", formatNumber(sum.electricity, 1), "kWh", "ϟ", "energy", "Recorded electricity")}
            ${metricCard("Waste generated", formatNumber(sum.waste, 1), "kg", "♻", "waste", "Recorded waste")}
        </section>

        <section class="content-grid">
            <article class="panel">
                <div class="panel-head">
                    <div><h3>Carbon footprint trend</h3><p>Daily estimated emissions · last 15 days</p></div>
                    <span class="tag">15 DAYS</span>
                </div>
                <div class="chart-wrap">${chartSVG(15)}</div>
            </article>
            <article class="panel">
                <div class="panel-head">
                    <div><h3>Recent activities</h3><p>Your latest tracked actions</p></div>
                    <a class="muted" href="#activities">View all ↗</a>
                </div>
                <div class="activity-list">${activityRows(recentRows(4))}</div>
            </article>
        </section>

        <section class="nature-banner">
            <div>
                <span class="status-pill">ONE PLANET. ONE RESPONSIBILITY.</span>
                <h2>Small changes.<br><span>Big difference.</span></h2>
                <p>Track the everyday choices that shape your footprint. Better awareness is the first step toward a lighter impact.</p>
                <a class="secondary-button" href="#recommendations">Explore recommendations ↗</a>
            </div>
            <div class="banner-stat"><strong>15 days</strong><small>of sample activity history</small></div>
        </section>
    `;
}

function activitiesPage() {
    const sorted = [...activities].sort((a, b) => b.date.localeCompare(a.date));
    return `
        ${pageHeader("My Activities", "Add and manage the everyday actions behind your environmental footprint.",
            '<button class="button primary" form="activity-form">＋ Save activity</button>')}
        <section class="panel">
            <div class="panel-head"><div><h3>Log a new activity</h3><p>Values are stored in this browser only.</p></div><span class="tag">LOCAL STORAGE</span></div>
            <form id="activity-form">
                <div class="form-grid">
                    <div class="field"><label for="activity-type">Activity type</label>
                        <select id="activity-type" name="type" required>
                            <option value="transport">Transport</option>
                            <option value="electricity">Electricity</option>
                            <option value="water">Water</option>
                            <option value="waste">Waste</option>
                            <option value="food">Food</option>
                        </select>
                    </div>
                    <div class="field"><label for="activity-amount">Amount</label><input id="activity-amount" name="amount" type="number" min="0.01" max="100000" step="0.01" placeholder="e.g. 12" required></div>
                    <div class="field"><label for="activity-date">Date</label><input id="activity-date" name="date" type="date" value="${dateOffset(0)}" required></div>
                    <div class="field"><label for="activity-note">Description</label><input id="activity-note" name="note" maxlength="70" placeholder="e.g. Bus commute"></div>
                </div>
                <div class="form-actions"><button class="button primary" type="submit">Save activity</button></div>
            </form>
        </section>
        <section class="panel" style="margin-top:16px">
            <div class="panel-head"><div><h3>Activity history</h3><p>${activities.length} records · demo and user entries</p></div><button class="button" id="reset-demo">Reset demo data</button></div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Activity</th><th>Category</th><th>Amount</th><th>Date</th><th>Source</th><th>Action</th></tr></thead>
                    <tbody>
                        ${sorted.map(item => {
                            const type = activityTypes[item.type] || activityTypes.transport;
                            return `<tr>
                                <td>${escapeHTML(item.note || type.label)}</td>
                                <td>${type.label}</td>
                                <td>${formatNumber(item.amount)} ${type.unit}</td>
                                <td>${formatDate(item.date)}</td>
                                <td><span class="tag">${item.demo ? "Demo" : "You added"}</span></td>
                                <td><button class="button danger delete-activity" data-id="${escapeHTML(item.id)}">Delete</button></td>
                            </tr>`;
                        }).join("")}
                    </tbody>
                </table>
            </div>
        </section>
    `;
}

function analyticsPage() {
    const sum = totals();
    const all = chartData(15);
    const average = all.reduce((total, item) => total + item.value, 0) / 15;
    const highest = Math.max(...all.map(item => item.value));
    const categoryValues = [
        ["Transport", sum.transport * .12, "#56d7df"],
        ["Electricity", sum.electricity * .42, "#e9bd75"],
        ["Water", sum.water * .0003, "#75bdf0"],
        ["Waste", sum.waste * .55, "#b8a4ee"],
        ["Food", sum.food * .7, "#a6ed68"]
    ];
    const totalCarbon = Math.max(.01, categoryValues.reduce((total, item) => total + item[1], 0));
    return `
        ${pageHeader("Carbon Analytics", "Explore your 15-day footprint history and estimated category contribution.")}
        <section class="stat-strip">
            <div class="stat-box"><strong>${formatNumber(sum.carbon, 1)} kg</strong><small>Total estimated CO₂e</small></div>
            <div class="stat-box"><strong>${formatNumber(average, 2)} kg</strong><small>Daily average</small></div>
            <div class="stat-box"><strong>${formatNumber(highest, 2)} kg</strong><small>Highest sample day</small></div>
        </section>
        <section class="panel">
            <div class="panel-head">
                <div><h3>Daily carbon trend</h3><p>Estimated kg CO₂e per day · 15-day demo dataset</p></div>
                <span class="tag">DAILY</span>
            </div>
            <div class="chart-wrap">${chartSVG(15)}</div>
        </section>
        <section class="content-grid">
            <article class="panel">
                <div class="panel-head"><div><h3>Category contribution</h3><p>Illustrative calculation factors</p></div></div>
                ${categoryValues.map(item => `
                    <div class="settings-row">
                        <div><strong>${item[0]}</strong><small>${formatNumber(item[1], 2)} kg CO₂e</small></div>
                        <strong>${Math.round(item[1] / totalCarbon * 100)}%</strong>
                    </div>
                    <div class="progress"><span style="width:${Math.max(2, item[1] / totalCarbon * 100)}%;background:${item[2]}"></span></div>
                `).join("")}
            </article>
            <article class="panel">
                <div class="panel-head"><div><h3>Environmental metrics</h3><p>Recorded activity totals</p></div></div>
                ${[
                    ["Water", `${formatNumber(sum.water, 0)} L`],
                    ["Electricity", `${formatNumber(sum.electricity, 1)} kWh`],
                    ["Waste", `${formatNumber(sum.waste, 1)} kg`],
                    ["Transport", `${formatNumber(sum.transport, 1)} km`]
                ].map(item => `<div class="report-row"><div><strong>${item[0]}</strong><small>15-day total</small></div><strong>${item[1]}</strong></div>`).join("")}
            </article>
        </section>
    `;
}

function challengesPage() {
    const cards = [
        ["01", "Low-carbon commute", "Replace two short car journeys with walking, cycling or public transport.", 68, "2 of 3 journeys"],
        ["02", "Water-wise week", "Build awareness of daily water use and reduce unnecessary consumption.", 54, "4 of 7 days"],
        ["03", "Waste less", "Separate recyclable waste and avoid single-use items where practical.", 80, "4 of 5 actions"],
        ["04", "Energy mindful", "Switch off idle devices and review your household energy habits.", 43, "3 of 7 days"],
        ["05", "Plant-forward plates", "Try more plant-forward meals during the week.", 60, "3 of 5 meals"],
        ["06", "Green routine", "Choose one repeatable sustainable habit and track it consistently.", 35, "2 of 6 steps"]
    ];
    return `
        ${pageHeader("Eco Challenges", "Small, practical goals to help turn awareness into sustainable habits.")}
        <section class="cards-grid">
            ${cards.map(item => `
                <article class="data-card">
                    <span class="card-icon">♧</span>
                    <span class="eyebrow">CHALLENGE ${item[0]}</span>
                    <h3>${item[1]}</h3>
                    <p>${item[2]}</p>
                    <div class="progress"><span style="width:${item[3]}%"></span></div>
                    <div class="progress-note"><span>${item[4]}</span><strong>${item[3]}%</strong></div>
                </article>
            `).join("")}
        </section>
    `;
}

function simulatorPage() {
    return `
        ${pageHeader("Impact Simulator", "Explore how changing a few habits could influence your estimated footprint.")}
        <section class="content-grid">
            <article class="panel">
                <div class="panel-head"><div><h3>Adjust your habits</h3><p>Illustrative scenarios based on demo totals.</p></div><span class="tag">WHAT IF?</span></div>
                <div class="simulator-control"><label for="transport-cut">Reduce car / transport activity</label><output id="transport-value">20%</output></div>
                <input id="transport-cut" type="range" min="0" max="100" value="20">
                <div class="simulator-control"><label for="energy-cut">Reduce electricity usage</label><output id="energy-value">15%</output></div>
                <input id="energy-cut" type="range" min="0" max="100" value="15">
                <div class="simulator-control"><label for="waste-cut">Reduce waste generated</label><output id="waste-value">25%</output></div>
                <input id="waste-cut" type="range" min="0" max="100" value="25">
            </article>
            <article class="panel">
                <div class="panel-head"><div><h3>Potential impact</h3><p>Scenario estimate, not a measured reduction.</p></div></div>
                <div class="stat-box"><strong id="sim-current">${formatNumber(totals().carbon, 1)} kg</strong><small>Current demo footprint</small></div>
                <div class="stat-box" style="margin-top:12px"><strong id="sim-saving" style="color:var(--lime)">0.0 kg</strong><small>Potential CO₂e reduction</small></div>
                <div class="stat-box" style="margin-top:12px"><strong id="sim-result">${formatNumber(totals().carbon, 1)} kg</strong><small>Estimated scenario footprint</small></div>
            </article>
        </section>
    `;
}

function recommendationsPage() {
    const recommendations = [
        ["Travel lighter", "For short trips, consider walking, cycling or public transport when safe and practical.", "Transport"],
        ["Review energy habits", "Switch off idle devices and use efficient lighting. Track your electricity use over time.", "Energy"],
        ["Make water visible", "Notice high-use routines and fix avoidable leaks. Small changes can add up.", "Water"],
        ["Sort before disposal", "Separate recyclable materials according to the facilities available in your area.", "Waste"],
        ["Try plant-forward meals", "Experiment with a few plant-forward meals each week while keeping nutrition balanced.", "Food"],
        ["Track consistently", "Record activities regularly so your personal trends become more useful.", "Tracking"]
    ];
    return `
        ${pageHeader("Recommendations", "Practical ideas based on common household sustainability opportunities.")}
        <section class="cards-grid">
            ${recommendations.map(item => `
                <article class="data-card">
                    <span class="card-icon">✧</span>
                    <span class="tag">${item[2]}</span>
                    <h3 style="margin-top:13px">${item[0]}</h3>
                    <p>${item[1]}</p>
                </article>
            `).join("")}
        </section>
    `;
}

function reportsPage() {
    const sum = totals();
    return `
        ${pageHeader("Reports", "Review your demo dataset or export activity records for your own analysis.")}
        <section class="panel">
            <div class="panel-head"><div><h3>15-day environmental summary</h3><p>Includes demo records and activities you add.</p></div><span class="tag">SUMMARY</span></div>
            <div class="stat-strip">
                <div class="stat-box"><strong>${formatNumber(sum.carbon, 1)}</strong><small>Estimated kg CO₂e</small></div>
                <div class="stat-box"><strong>${formatNumber(sum.water, 0)} L</strong><small>Water usage</small></div>
                <div class="stat-box"><strong>${formatNumber(sum.electricity, 1)} kWh</strong><small>Electricity usage</small></div>
            </div>
            <div class="report-row"><div><strong>Activity data CSV</strong><small>Download all activity records and demo labels.</small></div><button class="button primary" id="export-csv">Export CSV ↗</button></div>
            <div class="report-row"><div><strong>Reset sample dataset</strong><small>Restore the original 15-day sample activity history.</small></div><button class="button" id="reset-data">Reset data</button></div>
        </section>
    `;
}

function settingsPage() {
    return `
        ${pageHeader("Settings", "Manage local preferences and understand how this frontend stores data.")}
        <section class="panel">
            <div class="panel-head"><div><h3>Workspace preferences</h3><p>These settings apply in this browser.</p></div></div>
            <div class="settings-row"><div><strong>Light appearance</strong><small>Switch between dark and light workspace themes.</small></div><input class="switch" id="light-setting" type="checkbox"></div>
            <div class="settings-row"><div><strong>Demo dataset</strong><small>Sample values are illustrative and not measured readings.</small></div><span class="tag">ACTIVE</span></div>
            <div class="settings-row"><div><strong>Data storage</strong><small>Activities are saved locally in your browser using LocalStorage.</small></div><span class="tag">LOCAL ONLY</span></div>
            <div class="settings-row"><div><strong>Privacy note</strong><small>No account, remote server or cloud sync is connected in this frontend phase.</small></div><span class="tag">OFFLINE</span></div>
        </section>
    `;
}

const pages = {
    overview: ["Overview", overviewPage],
    activities: ["My Activities", activitiesPage],
    analytics: ["Carbon Analytics", analyticsPage],
    challenges: ["Eco Challenges", challengesPage],
    simulator: ["Impact Simulator", simulatorPage],
    recommendations: ["Recommendations", recommendationsPage],
    reports: ["Reports", reportsPage],
    settings: ["Settings", settingsPage]
};

function render() {
    const [title, page] = pages[currentPage] || pages.overview;
    pageName.textContent = title;
    appView.innerHTML = page();

    document.querySelectorAll(".navigation a").forEach(link => {
        link.classList.toggle("active", link.dataset.page === currentPage);
    });

    bindPageEvents();
}

function navigate() {
    const requested = location.hash.slice(1);
    currentPage = pages[requested] ? requested : "overview";
    render();
}

function addActivity(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const type = String(values.get("type"));
    const amount = Number(values.get("amount"));
    const date = String(values.get("date"));
    const note = String(values.get("note") || "").trim();

    if (!activityTypes[type] || !Number.isFinite(amount) || amount <= 0 || amount > 100000) {
        alert("Please enter a valid activity and amount.");
        return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        alert("Please select a valid date.");
        return;
    }

    activities.push({
        id: `user-${Date.now()}`,
        type,
        amount,
        date,
        note: note || activityTypes[type].label,
        demo: false
    });

    saveActivities(activities);
    render();
}

function exportCSV() {
    const rows = [
        ["Date", "Category", "Description", "Amount", "Unit", "Source"],
        ...activities.map(item => [
            item.date,
            activityTypes[item.type]?.label || item.type,
            item.note,
            item.amount,
            activityTypes[item.type]?.unit || "",
            item.demo ? "Demo" : "User"
        ])
    ];

    const csv = rows.map(row => row.map(value =>
        `"${String(value).replace(/"/g, '""')}"`
    ).join(",")).join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ecotrack-activity-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
}

function resetData() {
    if (!confirm("Reset all activities and restore the original demo dataset?")) return;
    activities = makeDemoData();
    saveActivities(activities);
    render();
}

function bindSimulator() {
    const controls = [
        ["transport-cut", "transport-value"],
        ["energy-cut", "energy-value"],
        ["waste-cut", "waste-value"]
    ];

    const update = () => {
        const transport = Number(document.querySelector("#transport-cut").value);
        const energy = Number(document.querySelector("#energy-cut").value);
        const waste = Number(document.querySelector("#waste-cut").value);
        document.querySelector("#transport-value").textContent = `${transport}%`;
        document.querySelector("#energy-value").textContent = `${energy}%`;
        document.querySelector("#waste-value").textContent = `${waste}%`;

        const sum = totals();
        const saving = sum.transport * .12 * transport / 100
            + sum.electricity * .42 * energy / 100
            + sum.waste * .55 * waste / 100;

        document.querySelector("#sim-saving").textContent = `${formatNumber(saving, 2)} kg`;
        document.querySelector("#sim-result").textContent = `${formatNumber(Math.max(0, sum.carbon - saving), 2)} kg`;
    };

    controls.forEach(([inputId]) => {
        document.querySelector(`#${inputId}`).addEventListener("input", update);
    });
    update();
}

function bindPageEvents() {
    const form = document.querySelector("#activity-form");
    if (form) form.addEventListener("submit", addActivity);

    document.querySelectorAll(".delete-activity").forEach(button => {
        button.addEventListener("click", () => {
            activities = activities.filter(item => item.id !== button.dataset.id);
            saveActivities(activities);
            render();
        });
    });

    document.querySelector("#reset-demo")?.addEventListener("click", resetData);
    document.querySelector("#reset-data")?.addEventListener("click", resetData);
    document.querySelector("#export-csv")?.addEventListener("click", exportCSV);

    const themeSwitch = document.querySelector("#light-setting");
    if (themeSwitch) {
        themeSwitch.checked = document.body.classList.contains("light-mode");
        themeSwitch.addEventListener("change", () => {
            document.body.classList.toggle("light-mode", themeSwitch.checked);
            localStorage.setItem("ecotrack-light-mode", String(themeSwitch.checked));
        });
    }

    if (currentPage === "simulator") bindSimulator();
}

function init() {
    document.querySelector("#current-date").textContent =
        new Intl.DateTimeFormat("en", {
            weekday: "short",
            day: "numeric",
            month: "short"
        }).format(new Date());

    document.querySelector("#theme-toggle").addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
        localStorage.setItem(
            "ecotrack-light-mode",
            String(document.body.classList.contains("light-mode"))
        );
    });

    document.querySelector("#global-search").addEventListener("keydown", event => {
        if (event.key !== "Enter") return;
        const query = event.currentTarget.value.toLowerCase().trim();
        const match = Object.entries(pages).find(([key, value]) =>
            value[0].toLowerCase().includes(query)
        );
        if (match) location.hash = match[0];
    });

    if (localStorage.getItem("ecotrack-light-mode") === "true") {
        document.body.classList.add("light-mode");
    }

    window.addEventListener("hashchange", navigate);
    navigate();
}

init();
