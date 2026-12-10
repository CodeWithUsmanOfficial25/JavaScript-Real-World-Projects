const STORAGE_KEY = "duedate_documents";
const SETTINGS_KEY = "duedate_settings";

const elements = {
    pages: document.querySelectorAll(".page"),
    navLinks: document.querySelectorAll("[data-page]"),
    modal: document.getElementById("documentModal"),
    form: document.getElementById("documentForm"),
    grid: document.getElementById("documentGrid"),
    empty: document.getElementById("emptyState"),
    search: document.getElementById("searchInput"),
    filter: document.getElementById("filterSelect"),
    toast: document.getElementById("toast")
};

let documents = loadDocuments();
let settings = loadSettings();
let toastTimer;

function loadDocuments() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function loadSettings() {
    try {
        const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
        return {
            reminderDays: Number(saved?.reminderDays) || 30
        };
    } catch {
        return { reminderDays: 30 };
    }
}

function saveDocuments() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
}

function saveSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function getDaysLeft(date) {
    if (!date) return null;

    const today = new Date();
    const expiry = new Date(`${date}T00:00:00`);

    today.setHours(0, 0, 0, 0);

    return Math.ceil((expiry - today) / 86400000);
}

function getStatus(document) {
    if (!document.expiryDate) return "unknown";

    const days = getDaysLeft(document.expiryDate);

    if (days < 0) return "expired";
    if (days <= settings.reminderDays) return "soon";

    return "valid";
}

function getStatusLabel(status) {
    const labels = {
        valid: "Up to date",
        soon: "Expiring soon",
        expired: "Expired",
        unknown: "No expiry date"
    };

    return labels[status];
}

function formatDate(date) {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        elements.toast.classList.remove("show");
    }, 2800);
}

function updateStats() {
    const counts = {
        total: documents.length,
        soon: 0,
        valid: 0,
        expired: 0
    };

    documents.forEach(document => {
        const status = getStatus(document);

        if (status !== "unknown") {
            counts[status]++;
        }
    });

    document.getElementById("totalCount").textContent = counts.total;
    document.getElementById("soonCount").textContent = counts.soon;
    document.getElementById("validCount").textContent = counts.valid;
    document.getElementById("expiredCount").textContent = counts.expired;
}

function renderUpcoming() {
    const upcoming = documents
        .filter(document => document.expiryDate && getDaysLeft(document.expiryDate) >= 0)
        .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
        .slice(0, 4);

    const container = document.getElementById("homeUpcoming");

    if (!upcoming.length) {
        container.innerHTML = `
            <div class="empty-state">
                <span>✳</span>
                <h3>Nothing approaching.</h3>
                <p>Your upcoming expiry dates will appear here.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = upcoming.map(document => {
        const status = getStatus(document);
        const days = getDaysLeft(document.expiryDate);

        return `
            <article class="upcoming-item">
                <div>
                    <strong>${escapeHTML(document.name)}</strong>
                    <p>${escapeHTML(document.category)}</p>
                </div>
                <span class="date-pill">${formatDate(document.expiryDate)}</span>
                <span class="status-pill status-${status}">
                    ${days === 0 ? "Expires today" : `${days} days left`}
                </span>
            </article>
        `;
    }).join("");
}

function renderDocuments() {
    const search = elements.search.value.trim().toLowerCase();
    const filter = elements.filter.value;

    const filtered = documents.filter(document => {
        const matchesSearch = `${document.name} ${document.category}`
            .toLowerCase()
            .includes(search);

        const matchesFilter = filter === "all" || getStatus(document) === filter;

        return matchesSearch && matchesFilter;
    });

    elements.grid.innerHTML = filtered.map(document => {
        const status = getStatus(document);
        const expiry = document.expiryDate
            ? formatDate(document.expiryDate)
            : "No expiry date";

        return `
            <article class="document-card">
                <div class="document-card-top">
                    <span class="document-symbol">◈</span>
                    <div class="card-menu">
                        <button data-edit="${escapeHTML(document.id)}" aria-label="Edit ${escapeHTML(document.name)}">✎</button>
                        <button data-delete="${escapeHTML(document.id)}" aria-label="Delete ${escapeHTML(document.name)}">×</button>
                    </div>
                </div>

                <h3>${escapeHTML(document.name)}</h3>
                <p class="category">${escapeHTML(document.category)}</p>

                <div class="card-divider"></div>

                <div class="document-card-bottom">
                    <div>
                        <p>Expiry date</p>
                        <strong>${expiry}</strong>
                    </div>
                    <span class="status-pill status-${status}">
                        ${getStatusLabel(status)}
                    </span>
                </div>
            </article>
        `;
    }).join("");

    elements.empty.classList.toggle("hidden", filtered.length > 0);
}

function renderTimeline() {
    const list = document.getElementById("timelineList");

    const dated = documents
        .filter(document => document.expiryDate)
        .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

    document.getElementById("timelineCount").textContent =
        `${dated.length} dated document${dated.length === 1 ? "" : "s"}`;

    if (!dated.length) {
        list.innerHTML = `<p>No expiry dates have been added yet.</p>`;
        return;
    }

    list.innerHTML = dated.map(document => {
        const days = getDaysLeft(document.expiryDate);
        const message = days < 0
            ? `Expired ${Math.abs(days)} days ago`
            : days === 0
                ? "Expires today"
                : `${days} days remaining`;

        return `
            <article class="timeline-item">
                <strong>${escapeHTML(document.name)}</strong>
                <p>${escapeHTML(document.category)} · ${formatDate(document.expiryDate)}</p>
                <span class="status-pill status-${getStatus(document)}">${message}</span>
            </article>
        `;
    }).join("");
}

function renderInsights() {
    const dated = documents.filter(document => document.expiryDate);
    const valid = dated.filter(document => getStatus(document) === "valid").length;
    const percentage = dated.length
        ? Math.round((valid / dated.length) * 100)
        : 0;

    document.getElementById("healthPercentage").textContent = `${percentage}%`;
    document.getElementById("healthFill").style.width = `${percentage}%`;

    const statuses = ["valid", "soon", "expired", "unknown"];

    document.getElementById("breakdownList").innerHTML = statuses.map(status => {
        const count = documents.filter(document => getStatus(document) === status).length;

        return `
            <div class="breakdown-row">
                <span>${getStatusLabel(status)}</span>
                <span>${count}</span>
            </div>
        `;
    }).join("");

    const categories = {};

    documents.forEach(document => {
        categories[document.category] = (categories[document.category] || 0) + 1;
    });

    const categoryContainer = document.getElementById("categoryBreakdown");

    categoryContainer.innerHTML = Object.entries(categories).length
        ? Object.entries(categories).map(([name, count]) => `
            <span class="category-chip">${escapeHTML(name)} · ${count}</span>
        `).join("")
        : "<p>No categories to display yet.</p>";
}

function renderAll() {
    updateStats();
    renderUpcoming();
    renderDocuments();
    renderTimeline();
    renderInsights();
}

function navigate(page) {
    const target = document.getElementById(`${page}Page`);

    if (!target) return;

    elements.pages.forEach(section => section.classList.remove("active"));
    target.classList.add("active");

    document.querySelectorAll(".main-nav .nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(record = null) {
    elements.form.reset();
    document.getElementById("documentId").value = record?.id || "";
    document.getElementById("docName").value = record?.name || "";
    document.getElementById("docCategory").value = record?.category || "Identity";
    document.getElementById("issueDate").value = record?.issueDate || "";
    document.getElementById("expiryDate").value = record?.expiryDate || "";
    document.getElementById("docNotes").value = record?.notes || "";

    document.getElementById("modalTitle").textContent =
        record ? "Edit your document." : "Add a document.";

    document.getElementById("formError").textContent = "";

    elements.modal.showModal();
}

function closeModal() {
    elements.modal.close();
}

function saveDocument(event) {
    event.preventDefault();

    const id = document.getElementById("documentId").value;
    const name = document.getElementById("docName").value.trim();
    const category = document.getElementById("docCategory").value;
    const issueDate = document.getElementById("issueDate").value;
    const expiryDate = document.getElementById("expiryDate").value;
    const notes = document.getElementById("docNotes").value.trim();
    const error = document.getElementById("formError");

    if (!name) {
        error.textContent = "Please enter a document name.";
        return;
    }

    if (issueDate && expiryDate && expiryDate < issueDate) {
        error.textContent = "Expiry date cannot be earlier than issue date.";
        return;
    }

    const existing = documents.find(item => item.id === id);

    const record = {
        id: id || (crypto.randomUUID
            ? crypto.randomUUID()
            : `doc-${Date.now()}-${Math.random().toString(16).slice(2)}`),
        name,
        category,
        issueDate,
        expiryDate,
        notes,
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    if (existing) {
        documents = documents.map(item => item.id === id ? record : item);
    } else {
        documents.push(record);
    }

    saveDocuments();
    renderAll();
    closeModal();

    showToast(existing ? "Document updated successfully." : "Document added successfully.");
}

function deleteDocument(id) {
    const document = documents.find(item => item.id === id);

    if (!document) return;

    if (!confirm(`Delete "${document.name}" from your collection?`)) return;

    documents = documents.filter(item => item.id !== id);

    saveDocuments();
    renderAll();
    showToast("Document deleted.");
}

function exportDocuments() {
    const data = {
        exportedAt: new Date().toISOString(),
        documents
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "duedate-document-backup.json";
    link.click();

    URL.revokeObjectURL(url);
    showToast("Your backup is ready.");
}

function clearCollection() {
    if (!documents.length) {
        showToast("Your collection is already empty.");
        return;
    }

    if (!confirm("Are you sure you want to remove every saved document?")) return;

    documents = [];
    saveDocuments();
    renderAll();
    showToast("Your collection has been cleared.");
}

elements.navLinks.forEach(link => {
    link.addEventListener("click", () => navigate(link.dataset.page));
});

document.getElementById("heroAddBtn").addEventListener("click", () => openModal());
document.getElementById("addDocumentBtn").addEventListener("click", () => openModal());
document.getElementById("emptyAddBtn").addEventListener("click", () => openModal());
document.getElementById("settingsBtn").addEventListener("click", () => navigate("settings"));

document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);

elements.form.addEventListener("submit", saveDocument);
elements.search.addEventListener("input", renderDocuments);
elements.filter.addEventListener("change", renderDocuments);

elements.grid.addEventListener("click", event => {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    if (editButton) {
        const document = documents.find(item => item.id === editButton.dataset.edit);
        if (document) openModal(document);
    }

    if (deleteButton) {
        deleteDocument(deleteButton.dataset.delete);
    }
});

document.getElementById("reminderDays").value = String(settings.reminderDays);

document.getElementById("reminderDays").addEventListener("change", event => {
    settings.reminderDays = Number(event.target.value);
    saveSettings();
    renderAll();
    showToast("Reminder preference updated.");
});

document.getElementById("exportBtn").addEventListener("click", exportDocuments);
document.getElementById("clearBtn").addEventListener("click", clearCollection);

renderAll();

// Contact and feedback: local browser storage only.
const feedbackForm = document.getElementById("feedbackForm");

if (feedbackForm) {
    feedbackForm.addEventListener("submit", event => {
        event.preventDefault();

        const feedback = {
            id: crypto.randomUUID
                ? crypto.randomUUID()
                : `feedback-${Date.now()}`,
            name: document.getElementById("feedbackName").value.trim(),
            email: document.getElementById("feedbackEmail").value.trim(),
            type: document.getElementById("feedbackType").value,
            rating: Number(document.getElementById("feedbackRating").value),
            message: document.getElementById("feedbackMessage").value.trim(),
            submittedAt: new Date().toISOString()
        };

        if (!feedback.name || !feedback.email || !feedback.message) {
            showToast("Please complete all required fields.");
            return;
        }

        try {
            const saved = JSON.parse(
                localStorage.getItem("duedate_feedback") || "[]"
            );

            saved.push(feedback);

            localStorage.setItem(
                "duedate_feedback",
                JSON.stringify(saved)
            );

            feedbackForm.reset();
            showToast("Thank you! Your feedback is saved in this browser.");
        } catch {
            showToast("Could not save feedback. Browser storage may be full.");
        }
    });
}
