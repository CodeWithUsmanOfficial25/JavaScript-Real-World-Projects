
$ErrorActionPreference = "Stop"

$project = (Get-Location).Path

if ((Split-Path $project -Leaf) -ne "05-Document-Expiry-Radar") {
    throw "Open PowerShell inside F:\JavaScript-Real-World-Projects\05-Document-Expiry-Radar first."
}

New-Item -ItemType Directory -Path "$project\css" -Force | Out-Null
New-Item -ItemType Directory -Path "$project\js" -Force | Out-Null

@'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#f3f0e9">
    <meta name="description" content="Keep every important document organized and never miss an expiry date.">
    <title>DueDate — Document Expiry Radar</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="css/style.css">
</head>
<body>

    <div class="ambient ambient-one"></div>
    <div class="ambient ambient-two"></div>

    <header class="site-header">
        <a href="#" class="brand" aria-label="DueDate home">
            <span class="brand-mark">d.</span>
            <span>due<span class="brand-light">date</span></span>
        </a>

        <nav class="main-nav" aria-label="Main navigation">
            <button class="nav-link active" data-page="home">Home</button>
            <button class="nav-link" data-page="documents">Documents</button>
            <button class="nav-link" data-page="timeline">Timeline</button>
            <button class="nav-link" data-page="insights">Insights</button>
        </nav>

        <button class="profile-button" id="settingsBtn" aria-label="Settings">
            <span>U</span>
        </button>
    </header>

    <main>

        <section class="page active" id="homePage">

            <div class="hero">
                <div class="hero-copy">
                    <span class="eyebrow"><span class="live-dot"></span> YOUR PERSONAL DOCUMENT SPACE</span>
                    <h1>Life moves fast.<br><em>Don't miss a date.</em></h1>
                    <p class="hero-description">
                        Your important documents deserve a little attention.
                        Keep everything together, stay ahead of expiry dates,
                        and enjoy one less thing to worry about.
                    </p>

                    <div class="hero-actions">
                        <button class="primary-button" id="heroAddBtn">
                            Add a document <span>↗</span>
                        </button>
                        <button class="text-button" data-page="documents">
                            Explore documents →
                        </button>
                    </div>

                    <div class="hero-note">
                        <span class="note-icon">✳</span>
                        A calmer way to stay organized.
                    </div>
                </div>

                <div class="hero-art">
                    <div class="art-orbit orbit-one"></div>
                    <div class="art-orbit orbit-two"></div>

                    <div class="floating-chip chip-top">
                        <span class="chip-symbol">✦</span>
                        Always one step ahead
                    </div>

                    <div class="passport-card">
                        <div class="passport-top">
                            <span>DOCUMENT VAULT</span>
                            <span>01 / 04</span>
                        </div>
                        <div class="passport-symbol">◈</div>
                        <div class="passport-name">Your documents.</div>
                        <div class="passport-subtitle">Safe. Organized. On time.</div>
                        <div class="passport-bottom">
                            <span>PERSONAL COLLECTION</span>
                            <span>✳</span>
                        </div>
                    </div>

                    <div class="floating-chip chip-bottom">
                        <span class="success-symbol">✓</span>
                        No missed renewals
                    </div>

                    <div class="mini-calendar">
                        <div class="calendar-head">
                            <span>UP NEXT</span>
                            <span>✦</span>
                        </div>
                        <strong>Passport</strong>
                        <div class="calendar-date">30 <small>NOV</small></div>
                        <span class="calendar-status">Renewal approaching</span>
                    </div>
                </div>
            </div>

            <section class="collection-section">
                <div class="section-heading">
                    <div>
                        <span class="eyebrow">A LITTLE OVERVIEW</span>
                        <h2>Your document universe.</h2>
                    </div>
                    <button class="text-button" data-page="documents">View collection →</button>
                </div>

                <div class="stats-grid">
                    <article class="stat-card stat-lilac">
                        <span class="stat-icon">▤</span>
                        <span class="stat-label">Total documents</span>
                        <strong id="totalCount">0</strong>
                        <span class="stat-caption">Your complete collection</span>
                    </article>

                    <article class="stat-card stat-peach">
                        <span class="stat-icon">◷</span>
                        <span class="stat-label">Expiring soon</span>
                        <strong id="soonCount">0</strong>
                        <span class="stat-caption">Within the next 30 days</span>
                    </article>

                    <article class="stat-card stat-mint">
                        <span class="stat-icon">✓</span>
                        <span class="stat-label">Up to date</span>
                        <strong id="validCount">0</strong>
                        <span class="stat-caption">Looking good so far</span>
                    </article>

                    <article class="stat-card stat-rose">
                        <span class="stat-icon">!</span>
                        <span class="stat-label">Expired</span>
                        <strong id="expiredCount">0</strong>
                        <span class="stat-caption">Need your attention</span>
                    </article>
                </div>
            </section>

            <section class="upcoming-section">
                <div class="section-heading">
                    <div>
                        <span class="eyebrow">KEEP AN EYE ON</span>
                        <h2>Coming up next.</h2>
                    </div>
                    <button class="text-button" data-page="timeline">Full timeline →</button>
                </div>
                <div id="homeUpcoming" class="upcoming-list"></div>
            </section>
        </section>

        <section class="page" id="documentsPage">
            <div class="page-intro">
                <span class="eyebrow">YOUR PERSONAL COLLECTION</span>
                <h1>Everything in <em>one place.</em></h1>
                <p>Find your documents, check their status and keep your collection up to date.</p>
            </div>

            <div class="toolbar">
                <label class="search-box">
                    <span>⌕</span>
                    <input type="search" id="searchInput" placeholder="Search your documents..." aria-label="Search documents">
                </label>

                <select id="filterSelect" aria-label="Filter documents">
                    <option value="all">All documents</option>
                    <option value="valid">Up to date</option>
                    <option value="soon">Expiring soon</option>
                    <option value="expired">Expired</option>
                    <option value="unknown">No expiry date</option>
                </select>

                <button class="primary-button" id="addDocumentBtn">+ Add document</button>
            </div>

            <div class="document-grid" id="documentGrid"></div>
            <div class="empty-state hidden" id="emptyState">
                <span>◈</span>
                <h3>Nothing here yet.</h3>
                <p>Try another search or add your first document.</p>
                <button class="primary-button" id="emptyAddBtn">Add a document</button>
            </div>
        </section>

        <section class="page" id="timelinePage">
            <div class="page-intro">
                <span class="eyebrow">LOOKING AHEAD</span>
                <h1>Time is <em>on your side.</em></h1>
                <p>A simple view of the dates that matter, so nothing catches you by surprise.</p>
            </div>

            <div class="timeline-summary">
                <span>YOUR UPCOMING RENEWALS</span>
                <strong id="timelineCount">0 documents</strong>
            </div>
            <div class="timeline-list" id="timelineList"></div>
        </section>

        <section class="page" id="insightsPage">
            <div class="page-intro">
                <span class="eyebrow">THE BIGGER PICTURE</span>
                <h1>A clearer view of <em>your records.</em></h1>
                <p>Understand your document collection at a glance.</p>
            </div>

            <div class="insight-layout">
                <article class="insight-card insight-main">
                    <span class="eyebrow">COLLECTION HEALTH</span>
                    <h2>Your documents, summarized.</h2>
                    <div class="health-number" id="healthPercentage">0%</div>
                    <p>Percentage of your dated documents that are currently up to date.</p>
                    <div class="health-track">
                        <div class="health-fill" id="healthFill"></div>
                    </div>
                </article>

                <article class="insight-card">
                    <span class="eyebrow">DOCUMENT BREAKDOWN</span>
                    <h2>By status</h2>
                    <div id="breakdownList" class="breakdown-list"></div>
                </article>
            </div>

            <div class="insight-card category-insight">
                <span class="eyebrow">YOUR CATEGORIES</span>
                <h2>What's in your vault?</h2>
                <div id="categoryBreakdown" class="category-breakdown"></div>
            </div>
        </section>

        <section class="page" id="settingsPage">
            <div class="page-intro">
                <span class="eyebrow">YOUR SPACE, YOUR RULES</span>
                <h1>Make it <em>yours.</em></h1>
                <p>Manage your local collection and notification preferences.</p>
            </div>

            <div class="settings-panel">
                <div class="setting-row">
                    <div>
                        <h3>Expiry reminder window</h3>
                        <p>Choose how early a document should be marked as expiring soon.</p>
                    </div>
                    <select id="reminderDays">
                        <option value="7">7 days</option>
                        <option value="15">15 days</option>
                        <option value="30" selected>30 days</option>
                        <option value="60">60 days</option>
                        <option value="90">90 days</option>
                    </select>
                </div>

                <div class="setting-row">
                    <div>
                        <h3>Local data storage</h3>
                        <p>Your documents are stored in this browser using LocalStorage.</p>
                    </div>
                    <span class="storage-label">● Active</span>
                </div>

                <div class="setting-row">
                    <div>
                        <h3>Export your collection</h3>
                        <p>Download a JSON backup of your document records.</p>
                    </div>
                    <button class="secondary-button" id="exportBtn">Export data ↓</button>
                </div>

                <div class="setting-row danger-row">
                    <div>
                        <h3>Clear your collection</h3>
                        <p>Remove all saved document records from this browser.</p>
                    </div>
                    <button class="danger-button" id="clearBtn">Clear collection</button>
                </div>
            </div>
        </section>
    </main>

    <footer class="site-footer">
        <a href="#" class="brand footer-brand">
            <span class="brand-mark">d.</span>
            <span>due<span class="brand-light">date</span></span>
        </a>
        <p>A little more organized, every day.</p>
        <span>DOCUMENT EXPIRY RADAR · 2026</span>
    </footer>

    <dialog class="document-modal" id="documentModal">
        <form id="documentForm">
            <div class="modal-header">
                <div>
                    <span class="eyebrow">YOUR DOCUMENT VAULT</span>
                    <h2 id="modalTitle">Add a document.</h2>
                </div>
                <button type="button" class="close-button" id="closeModal" aria-label="Close">×</button>
            </div>

            <input type="hidden" id="documentId">

            <label class="field-label">
                Document name
                <input type="text" id="docName" maxlength="80" placeholder="e.g. Passport" required>
            </label>

            <label class="field-label">
                Category
                <select id="docCategory" required>
                    <option value="Identity">Identity</option>
                    <option value="Education">Education</option>
                    <option value="Finance">Finance</option>
                    <option value="Travel">Travel</option>
                    <option value="Vehicle">Vehicle</option>
                    <option value="Employment">Employment</option>
                    <option value="Insurance">Insurance</option>
                    <option value="Other">Other</option>
                </select>
            </label>

            <label class="field-label">
                Issue date
                <input type="date" id="issueDate">
            </label>

            <label class="field-label">
                Expiry date
                <input type="date" id="expiryDate">
            </label>

            <label class="field-label">
                Notes
                <textarea id="docNotes" rows="3" maxlength="500" placeholder="Add any useful details..."></textarea>
            </label>

            <p class="form-error" id="formError" role="alert"></p>

            <div class="modal-actions">
                <button type="button" class="secondary-button" id="cancelModal">Cancel</button>
                <button type="submit" class="primary-button">Save document ↗</button>
            </div>
        </form>
    </dialog>

    <div class="toast" id="toast" role="status"></div>

    <script src="js/app.js"></script>
</body>
</html>
'@ | Set-Content -Encoding UTF8 "$project\index.html"

@'
:root {
    --paper: #f3f0e9;
    --ink: #292a35;
    --muted: #888994;
    --purple: #8980c9;
    --purple-dark: #6960a7;
    --peach: #f4c9b3;
    --mint: #c9e3d5;
    --rose: #edc5c9;
    --white: #fffefa;
    --shadow: 10px 10px 25px #d9d6d0, -10px -10px 25px #ffffff;
    --soft-shadow: 5px 5px 15px #d9d6d0, -5px -5px 15px #ffffff;
}

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

html {
    scroll-behavior: smooth;
}

body {
    background: var(--paper);
    color: var(--ink);
    font-family: "DM Sans", sans-serif;
    min-height: 100vh;
    overflow-x: hidden;
}

button, input, select, textarea {
    font: inherit;
}

button {
    cursor: pointer;
}

button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
    outline: 3px solid #9990dc;
    outline-offset: 3px;
}

.ambient {
    position: fixed;
    width: 360px;
    height: 360px;
    border-radius: 50%;
    filter: blur(100px);
    opacity: .22;
    pointer-events: none;
    z-index: -1;
}

.ambient-one {
    background: #b5a9eb;
    top: 10%;
    right: -180px;
}

.ambient-two {
    background: #f0bca7;
    bottom: -200px;
    left: -150px;
}

.site-header {
    width: min(1240px, 92%);
    margin: 24px auto 0;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    position: relative;
    z-index: 5;
}

.brand {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-size: 21px;
    font-weight: 700;
    text-decoration: none;
    color: var(--ink);
    width: fit-content;
    letter-spacing: -1px;
}

.brand-mark {
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border-radius: 13px;
    background: var(--ink);
    color: white;
    font-family: "Playfair Display", serif;
    font-size: 24px;
}

.brand-light {
    font-weight: 400;
    color: var(--muted);
}

.main-nav {
    display: flex;
    gap: 5px;
    padding: 7px;
    border-radius: 50px;
    background: rgba(255,255,255,.56);
    border: 1px solid rgba(255,255,255,.8);
    backdrop-filter: blur(18px);
    box-shadow: 3px 4px 15px rgba(45,43,64,.06);
}

.nav-link {
    border: none;
    background: transparent;
    color: #777783;
    border-radius: 40px;
    padding: 11px 19px;
    font-size: 12px;
    font-weight: 600;
    transition: .3s ease;
}

.nav-link:hover {
    color: var(--purple-dark);
}

.nav-link.active {
    color: white;
    background: var(--ink);
    box-shadow: 0 4px 12px rgba(41,42,53,.2);
}

.profile-button {
    justify-self: end;
    border: none;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: #e4dfd5;
    box-shadow: var(--soft-shadow);
    padding: 4px;
}

.profile-button span {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    background: #b4a9df;
    border-radius: 50%;
    color: white;
    font-weight: 700;
}

main {
    width: min(1240px, 92%);
    margin: auto;
    min-height: 650px;
}

.page {
    display: none;
    padding: 90px 0 50px;
    animation: pageEnter .55s ease both;
}

.page.active {
    display: block;
}

@keyframes pageEnter {
    from {
        opacity: 0;
        transform: translateY(16px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.hero {
    min-height: 510px;
    display: grid;
    grid-template-columns: 1.05fr .95fr;
    align-items: center;
    gap: 35px;
}

.hero-copy {
    padding: 20px 0;
    animation: slideIn .8s ease both;
}

@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateX(-25px);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.eyebrow {
    font-size: 10px;
    letter-spacing: 2px;
    color: var(--purple-dark);
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 9px;
}

.live-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #75a88c;
    box-shadow: 0 0 0 4px rgba(117,168,140,.16);
}

.hero h1, .page-intro h1 {
    font-family: "Playfair Display", serif;
    font-size: clamp(45px, 5.4vw, 72px);
    line-height: 1.12;
    font-weight: 600;
    letter-spacing: -2px;
    margin: 28px 0 20px;
}

h1 em, h2 em {
    font-weight: 500;
    color: var(--purple-dark);
}

.hero-description, .page-intro p {
    max-width: 490px;
    line-height: 1.9;
    color: #777783;
    font-size: 14px;
}

.hero-actions {
    display: flex;
    gap: 25px;
    align-items: center;
    margin-top: 30px;
}

.primary-button {
    border: none;
    padding: 15px 22px;
    border-radius: 13px;
    background: var(--ink);
    color: white;
    font-size: 12px;
    font-weight: 600;
    box-shadow: 0 7px 16px rgba(41,42,53,.16);
    transition: transform .25s ease, box-shadow .25s ease;
}

.primary-button:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 22px rgba(41,42,53,.2);
}

.primary-button span {
    margin-left: 15px;
}

.text-button {
    background: transparent;
    border: none;
    color: var(--purple-dark);
    font-weight: 600;
    font-size: 12px;
    transition: .2s;
}

.text-button:hover {
    transform: translateX(4px);
}

.hero-note {
    margin-top: 50px;
    font-size: 11px;
    color: #898994;
    display: flex;
    align-items: center;
    gap: 10px;
}

.note-icon {
    color: #b48b72;
    font-size: 20px;
}

.hero-art {
    height: 450px;
    position: relative;
    display: grid;
    place-items: center;
    perspective: 1000px;
    animation: artEnter 1s ease both;
}

@keyframes artEnter {
    from {
        opacity: 0;
        transform: scale(.92) translateY(20px);
    }
    to {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
}

.art-orbit {
    position: absolute;
    border: 1px solid rgba(137,128,201,.23);
    border-radius: 50%;
    transform: rotate(-22deg);
}

.orbit-one {
    width: 440px;
    height: 330px;
}

.orbit-two {
    width: 350px;
    height: 450px;
    transform: rotate(35deg);
}

.passport-card {
    position: relative;
    width: 300px;
    height: 360px;
    padding: 28px;
    border-radius: 25px;
    background: linear-gradient(145deg, #8d84cc, #6d64ad);
    color: white;
    box-shadow: 18px 22px 35px rgba(86,76,148,.27), inset 2px 2px 5px rgba(255,255,255,.3);
    transform: rotate(-7deg);
    animation: floatCard 6s ease-in-out infinite;
    z-index: 2;
}

@keyframes floatCard {
    0%, 100% { transform: translateY(0) rotate(-7deg); }
    50% { transform: translateY(-13px) rotate(-5deg); }
}

.passport-top, .passport-bottom {
    display: flex;
    justify-content: space-between;
    font-size: 8px;
    letter-spacing: 1.5px;
    opacity: .8;
}

.passport-symbol {
    margin-top: 70px;
    font-size: 45px;
}

.passport-name {
    font-family: "Playfair Display", serif;
    font-size: 28px;
    margin-top: 8px;
}

.passport-subtitle {
    font-size: 10px;
    margin-top: 8px;
    opacity: .75;
}

.passport-bottom {
    position: absolute;
    bottom: 25px;
    left: 28px;
    right: 28px;
}

.floating-chip {
    position: absolute;
    z-index: 3;
    padding: 14px 18px;
    border-radius: 14px;
    background: rgba(255,255,255,.78);
    backdrop-filter: blur(15px);
    border: 1px solid rgba(255,255,255,.9);
    box-shadow: 8px 12px 25px rgba(50,48,65,.1);
    font-size: 10px;
    font-weight: 600;
}

.chip-top {
    top: 35px;
    right: 0;
    animation: chipFloat 5s ease-in-out infinite;
}

.chip-bottom {
    bottom: 35px;
    left: 0;
    animation: chipFloat 5.5s ease-in-out infinite reverse;
}

.chip-symbol {
    color: #bd9c56;
    margin-right: 7px;
}

.success-symbol {
    color: #5d9b76;
    margin-right: 7px;
}

.mini-calendar {
    position: absolute;
    bottom: 78px;
    right: 0;
    width: 165px;
    padding: 17px;
    border-radius: 17px;
    background: rgba(255,255,255,.88);
    backdrop-filter: blur(15px);
    box-shadow: var(--shadow);
    z-index: 4;
    animation: chipFloat 6s ease-in-out infinite;
}

@keyframes chipFloat {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-9px); }
}

.calendar-head {
    display: flex;
    justify-content: space-between;
    font-size: 8px;
    color: var(--purple-dark);
    letter-spacing: 1px;
    margin-bottom: 15px;
}

.mini-calendar strong {
    font-size: 13px;
}

.calendar-date {
    font-family: "Playfair Display", serif;
    font-size: 35px;
    margin: 8px 0;
}

.calendar-date small {
    font-family: "DM Sans", sans-serif;
    font-size: 10px;
    color: var(--muted);
}

.calendar-status {
    font-size: 8px;
    color: #b17b65;
}

.collection-section, .upcoming-section {
    padding: 65px 0 20px;
}

.section-heading {
    display: flex;
    justify-content: space-between;
    align-items: end;
    margin-bottom: 28px;
}

.section-heading h2, .insight-card h2 {
    font-family: "Playfair Display", serif;
    font-size: 32px;
    font-weight: 600;
    margin-top: 10px;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 18px;
}

.stat-card {
    min-height: 185px;
    padding: 24px;
    border-radius: 23px;
    position: relative;
    transition: transform .3s ease;
    box-shadow: 5px 7px 20px rgba(55,52,67,.07), inset 1px 1px 2px rgba(255,255,255,.8);
}

.stat-card:hover {
    transform: translateY(-6px) rotate(-.5deg);
}

.stat-lilac { background: #e2ddf3; }
.stat-peach { background: #f3dfd3; }
.stat-mint { background: #d9e9dc; }
.stat-rose { background: #f0dcdf; }

.stat-icon {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 12px;
    background: rgba(255,255,255,.5);
    font-size: 16px;
}

.stat-label {
    display: block;
    font-size: 11px;
    color: #696975;
    margin-top: 18px;
}

.stat-card strong {
    display: block;
    font-size: 34px;
    margin-top: 3px;
}

.stat-caption {
    font-size: 9px;
    color: #85838e;
}

.upcoming-list {
    display: grid;
    gap: 12px;
}

.upcoming-item {
    background: rgba(255,255,255,.58);
    border: 1px solid rgba(255,255,255,.9);
    border-radius: 17px;
    padding: 17px 22px;
    display: grid;
    grid-template-columns: 1fr auto auto;
    gap: 25px;
    align-items: center;
    box-shadow: 0 5px 16px rgba(45,43,64,.04);
    transition: .25s ease;
}

.upcoming-item:hover {
    transform: translateX(5px);
    background: white;
}

.upcoming-item strong {
    font-size: 12px;
}

.upcoming-item p {
    color: var(--muted);
    font-size: 10px;
    margin-top: 5px;
}

.date-pill, .status-pill {
    border-radius: 30px;
    padding: 8px 12px;
    font-size: 9px;
    font-weight: 600;
    white-space: nowrap;
}

.date-pill { background: #ece8f8; color: #7064aa; }
.status-valid { background: #e1eee5; color: #528467; }
.status-soon { background: #f8e8d9; color: #ad784d; }
.status-expired { background: #f4dfe2; color: #b05e68; }
.status-unknown { background: #e8e8ed; color: #777783; }

.page-intro {
    margin-bottom: 45px;
}

.page-intro h1 {
    font-size: clamp(40px, 5vw, 60px);
    margin: 18px 0;
}

.toolbar {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 30px;
}

.search-box {
    flex: 1;
    display: flex;
    gap: 12px;
    align-items: center;
    background: rgba(255,255,255,.7);
    border: 1px solid white;
    padding: 0 17px;
    border-radius: 13px;
    height: 49px;
}

.search-box span {
    font-size: 25px;
    color: var(--muted);
}

.search-box input {
    border: none;
    outline: none;
    background: transparent;
    width: 100%;
    font-size: 12px;
    color: var(--ink);
}

.toolbar select, .setting-row select {
    border: none;
    background: rgba(255,255,255,.75);
    border-radius: 12px;
    padding: 14px;
    color: var(--ink);
    font-size: 11px;
}

.document-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
}

.document-card {
    padding: 23px;
    border-radius: 20px;
    background: rgba(255,255,255,.64);
    border: 1px solid rgba(255,255,255,.95);
    box-shadow: 5px 6px 18px rgba(50,48,65,.05);
    transition: transform .3s ease, box-shadow .3s ease;
    animation: cardEnter .5s ease both;
}

@keyframes cardEnter {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
}

.document-card:hover {
    transform: translateY(-6px) rotate(.3deg);
    box-shadow: 10px 14px 28px rgba(50,48,65,.1);
}

.document-card-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.document-symbol {
    width: 43px;
    height: 43px;
    display: grid;
    place-items: center;
    border-radius: 14px;
    background: #e9e4f7;
    color: var(--purple-dark);
    font-size: 19px;
}

.card-menu {
    display: flex;
    gap: 7px;
}

.card-menu button {
    border: none;
    background: #f0eee9;
    color: #777783;
    width: 29px;
    height: 29px;
    border-radius: 9px;
}

.document-card h3 {
    font-family: "Playfair Display", serif;
    font-size: 21px;
    margin-top: 23px;
}

.document-card .category {
    color: var(--muted);
    font-size: 10px;
    margin-top: 5px;
}

.card-divider {
    height: 1px;
    background: #ece9e4;
    margin: 20px 0;
}

.document-card-bottom {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
}

.document-card-bottom p {
    font-size: 10px;
    color: var(--muted);
}

.document-card-bottom strong {
    display: block;
    color: var(--ink);
    margin-top: 5px;
    font-size: 11px;
}

.empty-state {
    text-align: center;
    padding: 70px 20px;
    background: rgba(255,255,255,.5);
    border-radius: 25px;
}

.empty-state.hidden {
    display: none;
}

.empty-state > span {
    font-size: 45px;
    color: var(--purple);
}

.empty-state h3 {
    font-family: "Playfair Display", serif;
    font-size: 27px;
    margin: 15px 0 8px;
}

.empty-state p {
    color: var(--muted);
    font-size: 12px;
    margin-bottom: 22px;
}

.timeline-summary {
    display: flex;
    justify-content: space-between;
    padding: 20px 25px;
    border-radius: 15px;
    background: #e5e0f3;
    font-size: 10px;
    color: var(--purple-dark);
    letter-spacing: 1px;
    margin-bottom: 25px;
}

.timeline-summary strong {
    letter-spacing: 0;
}

.timeline-list {
    border-left: 2px solid #d5cfe8;
    margin-left: 15px;
    padding-left: 30px;
    display: grid;
    gap: 20px;
}

.timeline-item {
    position: relative;
    background: rgba(255,255,255,.66);
    border: 1px solid white;
    padding: 22px;
    border-radius: 17px;
}

.timeline-item::before {
    content: "";
    position: absolute;
    left: -39px;
    top: 25px;
    width: 14px;
    height: 14px;
    background: var(--purple);
    border: 4px solid var(--paper);
    border-radius: 50%;
}

.timeline-item strong {
    font-family: "Playfair Display", serif;
    font-size: 19px;
}

.timeline-item p {
    font-size: 11px;
    color: var(--muted);
    margin-top: 8px;
}

.insight-layout {
    display: grid;
    grid-template-columns: 1.2fr .8fr;
    gap: 20px;
}

.insight-card {
    border-radius: 23px;
    padding: 30px;
    background: rgba(255,255,255,.67);
    border: 1px solid white;
    box-shadow: 5px 8px 20px rgba(50,48,65,.05);
}

.insight-main {
    background: #e3def2;
}

.health-number {
    font-family: "Playfair Display", serif;
    font-size: 65px;
    margin-top: 30px;
    color: var(--purple-dark);
}

.insight-card > p {
    font-size: 11px;
    line-height: 1.8;
    color: #777783;
    max-width: 400px;
}

.health-track {
    height: 10px;
    background: rgba(255,255,255,.7);
    border-radius: 30px;
    margin-top: 28px;
    overflow: hidden;
}

.health-fill {
    height: 100%;
    width: 0;
    border-radius: 30px;
    background: var(--purple-dark);
    transition: width .8s ease;
}

.breakdown-list {
    display: grid;
    gap: 20px;
    margin-top: 30px;
}

.breakdown-row {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    align-items: center;
}

.breakdown-row span:last-child {
    font-weight: 700;
}

.category-insight {
    margin-top: 20px;
}

.category-breakdown {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 25px;
}

.category-chip {
    padding: 12px 16px;
    border-radius: 30px;
    background: #eeeaf7;
    font-size: 10px;
    color: #6960a7;
}

.settings-panel {
    padding: 10px 30px;
    border-radius: 22px;
    background: rgba(255,255,255,.67);
    border: 1px solid white;
}

.setting-row {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    align-items: center;
    padding: 26px 0;
    border-bottom: 1px solid #eae7e1;
}

.setting-row:last-child {
    border-bottom: none;
}

.setting-row h3 {
    font-size: 13px;
}

.setting-row p {
    font-size: 10px;
    color: var(--muted);
    margin-top: 7px;
    line-height: 1.7;
}

.storage-label {
    color: #589272;
    font-size: 11px;
    white-space: nowrap;
}

.secondary-button, .danger-button {
    padding: 12px 17px;
    border: none;
    border-radius: 11px;
    font-size: 10px;
    font-weight: 600;
    white-space: nowrap;
}

.secondary-button {
    background: #e9e4f6;
    color: var(--purple-dark);
}

.danger-button {
    background: #f4e0e1;
    color: #a84f59;
}

.site-footer {
    width: min(1240px, 92%);
    margin: 50px auto 0;
    border-top: 1px solid rgba(100,95,110,.15);
    padding: 28px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
}

.footer-brand {
    font-size: 17px;
}

.footer-brand .brand-mark {
    width: 29px;
    height: 29px;
    font-size: 18px;
    border-radius: 10px;
}

.site-footer p, .site-footer > span {
    font-size: 9px;
    color: var(--muted);
}

.document-modal {
    border: none;
    border-radius: 23px;
    padding: 30px;
    width: min(490px, 92%);
    max-height: 90vh;
    overflow-y: auto;
    margin: auto;
    background: var(--white);
    color: var(--ink);
    box-shadow: 0 25px 80px rgba(30,28,40,.25);
}

.document-modal::backdrop {
    background: rgba(36,34,48,.45);
    backdrop-filter: blur(5px);
}

.document-modal[open] {
    animation: modalEnter .25s ease both;
}

@keyframes modalEnter {
    from { opacity: 0; transform: translateY(15px) scale(.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: start;
    margin-bottom: 25px;
}

.modal-header h2 {
    font-family: "Playfair Display", serif;
    font-size: 27px;
    margin-top: 10px;
}

.close-button {
    border: none;
    background: #f0eee9;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    font-size: 23px;
    color: #777783;
}

.field-label {
    display: grid;
    gap: 8px;
    font-size: 11px;
    font-weight: 600;
    margin-bottom: 17px;
}

.field-label input, .field-label select, .field-label textarea {
    width: 100%;
    border: 1px solid #e7e3dc;
    background: #f8f6f1;
    padding: 13px;
    border-radius: 11px;
    color: var(--ink);
    font-size: 12px;
    resize: vertical;
}

.form-error {
    color: #b04e59;
    font-size: 11px;
    min-height: 16px;
    margin-bottom: 8px;
}

.modal-actions {
    display: flex;
    justify-content: end;
    gap: 10px;
}

.toast {
    position: fixed;
    bottom: 25px;
    left: 50%;
    transform: translate(-50%, 20px);
    opacity: 0;
    pointer-events: none;
    background: var(--ink);
    color: white;
    padding: 14px 22px;
    border-radius: 30px;
    font-size: 11px;
    z-index: 20;
    transition: .3s ease;
    box-shadow: 0 8px 25px rgba(0,0,0,.15);
}

.toast.show {
    opacity: 1;
    transform: translate(-50%, 0);
}

@media (max-width: 900px) {
    .hero {
        grid-template-columns: 1fr 1fr;
        gap: 10px;
    }

    .hero-art {
        transform: scale(.85);
    }

    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
    }

    .document-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 650px) {
    .site-header {
        grid-template-columns: 1fr auto;
        gap: 15px;
    }

    .main-nav {
        grid-column: 1 / -1;
        grid-row: 2;
        justify-content: center;
        width: 100%;
        overflow-x: auto;
    }

    .nav-link {
        padding: 10px 13px;
        white-space: nowrap;
    }

    .page {
        padding-top: 55px;
    }

    .hero {
        grid-template-columns: 1fr;
    }

    .hero-copy {
        padding-top: 25px;
    }

    .hero-art {
        height: 390px;
        transform: scale(.88);
        margin: -10px 0;
    }

    .hero h1 {
        font-size: 48px;
    }

    .section-heading {
        align-items: start;
        gap: 15px;
    }

    .section-heading h2 {
        font-size: 25px;
    }

    .stats-grid {
        gap: 12px;
    }

    .stat-card {
        min-height: 165px;
        padding: 18px;
    }

    .document-grid {
        grid-template-columns: 1fr;
    }

    .toolbar {
        flex-wrap: wrap;
    }

    .search-box {
        flex-basis: 100%;
    }

    .toolbar select {
        flex: 1;
    }

    .insight-layout {
        grid-template-columns: 1fr;
    }

    .setting-row {
        align-items: start;
        flex-direction: column;
    }

    .site-footer {
        flex-wrap: wrap;
    }

    .upcoming-item {
        grid-template-columns: 1fr auto;
        gap: 12px;
    }

    .upcoming-item .status-pill {
        grid-column: 2;
    }

    .timeline-summary {
        gap: 12px;
        flex-wrap: wrap;
    }
}

@media (max-width: 380px) {
    .hero h1 {
        font-size: 40px;
    }

    .hero-actions {
        flex-wrap: wrap;
    }

    .stats-grid {
        grid-template-columns: 1fr;
    }

    .hero-art {
        transform: scale(.76);
        margin-left: -20px;
        margin-right: -20px;
    }
}

@media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
        scroll-behavior: auto !important;
        animation-duration: .01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: .01ms !important;
    }
}
'@ | Set-Content -Encoding UTF8 "$project\css\style.css"

@'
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
'@ | Set-Content -Encoding UTF8 "$project\js\app.js"

@'
# DueDate — Document Expiry Radar

A personal document management and expiry tracking application.

## Features

- Organize documents by category.
- Track issue and expiry dates.
- Identify expired and upcoming documents.
- Search and filter the collection.
- Edit and delete document records.
- View an expiry timeline.
- Review collection insights.
- Configure the reminder window.
- Export document records as JSON.
- Save data locally in the browser.

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage

## Run locally

Open `index.html` in a browser or use VS Code Live Server.

## Data and privacy

This frontend stores document metadata in browser LocalStorage.
It does not upload records to a server.

Do not use real identity numbers or confidential document scans in this frontend prototype.

## Current scope

Frontend-only implementation. No backend, authentication, cloud synchronization, or automated email notifications are included.

## Project status

Initial frontend implementation.
'@ | Set-Content -Encoding UTF8 "$project\README.md"

@'
node_modules/
.env
.DS_Store
Thumbs.db
'@ | Set-Content -Encoding UTF8 "$project\.gitignore"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " DOCUMENT EXPIRY RADAR CREATED" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Project: $project"
Write-Host "Files: index.html, css/style.css, js/app.js, README.md"
Write-Host ""
Write-Host "Opening project in VS Code..."
