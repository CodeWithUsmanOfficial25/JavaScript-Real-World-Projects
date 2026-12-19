const photoSet = window.FindItPhotos;

const sampleItems = [
  {
    id: 'sample-1',
    type: 'lost',
    title: 'iPhone 15 Pro',
    category: 'Electronics',
    place: 'University of Sargodha',
    date: '2026-12-17',
    description: 'A black iPhone 15 Pro with a dark protective case. The owner can identify the lock-screen details.',
    image: photoSet.camera,
    contactName: 'Ayesha',
    created: 1
  },
  {
    id: 'sample-2',
    type: 'lost',
    title: 'Brown Leather Wallet',
    category: 'Accessories',
    place: 'Company Bagh',
    date: '2026-12-16',
    description: 'A brown leather wallet with a distinctive inner lining.',
    image: photoSet.wallet,
    contactName: 'Hamza',
    created: 2
  },
  {
    id: 'sample-3',
    type: 'lost',
    title: 'Black Laptop Bag',
    category: 'Bags',
    place: 'Sargodha Railway Station',
    date: '2026-12-15',
    description: 'A black laptop bag with a padded laptop compartment.',
    image: photoSet.bag,
    contactName: 'Mariam',
    created: 3
  },
  {
    id: 'sample-4',
    type: 'lost',
    title: 'Silver Wrist Watch',
    category: 'Accessories',
    place: 'Satellite Town',
    date: '2026-12-14',
    description: 'A silver wristwatch with a small scratch near the clasp.',
    image: photoSet.watch,
    contactName: 'Bilal',
    created: 4
  },
  {
    id: 'sample-5',
    type: 'lost',
    title: 'Student ID Card',
    category: 'Documents',
    place: 'UOS Library',
    date: '2026-12-13',
    description: 'A university student card. Claimants should verify identifying details privately.',
    image: photoSet.notebook,
    contactName: 'Noor',
    created: 5
  },
  {
    id: 'sample-6',
    type: 'lost',
    title: 'Honda Bike Keys',
    category: 'Other',
    place: 'Fatima Jinnah Road',
    date: '2026-12-12',
    description: 'A set of motorcycle keys attached to a small keychain.',
    image: photoSet.keys,
    contactName: 'Zain',
    created: 6
  },
  {
    id: 'sample-7',
    type: 'lost',
    title: 'Blue Backpack',
    category: 'Bags',
    place: 'Jinnah Hall',
    date: '2026-12-11',
    description: 'A blue backpack with multiple compartments and a side bottle pocket.',
    image: photoSet.backpack,
    contactName: 'Sara',
    created: 7
  },
  {
    id: 'sample-8',
    type: 'lost',
    title: 'Gold Ring',
    category: 'Accessories',
    place: 'Model Town',
    date: '2026-12-10',
    description: 'A small gold-coloured ring with a distinctive design.',
    image: photoSet.watch,
    contactName: 'Omar',
    created: 8
  },
  {
    id: 'sample-9',
    type: 'lost',
    title: 'AirPods Pro',
    category: 'Electronics',
    place: 'University Cafeteria',
    date: '2026-12-09',
    description: 'White wireless earbuds in a charging case.',
    image: photoSet.headphones,
    contactName: 'Hira',
    created: 9
  },
  {
    id: 'sample-10',
    type: 'lost',
    title: 'Prescription Glasses',
    category: 'Other',
    place: 'Civil Hospital',
    date: '2026-12-08',
    description: 'Prescription glasses with a lightweight dark frame.',
    image: photoSet.glasses,
    contactName: 'Usman',
    created: 10
  },
  {
    id: 'sample-11',
    type: 'found',
    title: 'Samsung Galaxy S24',
    category: 'Electronics',
    place: 'University Main Gate',
    date: '2026-12-19',
    description: 'A Samsung smartphone found near the main gate. Owner must identify the case and device details.',
    image: photoSet.camera,
    contactName: 'Ali',
    created: 11
  },
  {
    id: 'sample-12',
    type: 'found',
    title: 'Black Leather Wallet',
    category: 'Accessories',
    place: 'Company Bagh',
    date: '2026-12-18',
    description: 'A black leather wallet found on a public bench.',
    image: photoSet.wallet,
    contactName: 'Fatima',
    created: 12
  },
  {
    id: 'sample-13',
    type: 'found',
    title: 'Dell Laptop Charger',
    category: 'Electronics',
    place: 'UOS Computer Lab',
    date: '2026-12-18',
    description: 'A Dell laptop charger left near a computer workstation.',
    image: photoSet.camera,
    contactName: 'Ahmed',
    created: 13
  },
  {
    id: 'sample-14',
    type: 'found',
    title: 'Blue Water Bottle',
    category: 'Other',
    place: 'University Library',
    date: '2026-12-17',
    description: 'A reusable blue water bottle found inside the library.',
    image: photoSet.bottle,
    contactName: 'Maham',
    created: 14
  },
  {
    id: 'sample-15',
    type: 'found',
    title: 'Car Keys',
    category: 'Other',
    place: 'Satellite Town',
    date: '2026-12-17',
    description: 'A set of car keys found near a parking area. Owner should identify the keychain.',
    image: photoSet.keys,
    contactName: 'Danish',
    created: 15
  },
  {
    id: 'sample-16',
    type: 'found',
    title: 'Student Notebook',
    category: 'Documents',
    place: 'UOS Cafeteria',
    date: '2026-12-16',
    description: 'A student notebook with handwritten study notes.',
    image: photoSet.notebook,
    contactName: 'Iqra',
    created: 16
  },
  {
    id: 'sample-17',
    type: 'found',
    title: 'White Earbuds Case',
    category: 'Electronics',
    place: 'Fatima Jinnah Road',
    date: '2026-12-15',
    description: 'A white wireless earbuds charging case.',
    image: photoSet.headphones,
    contactName: 'Saad',
    created: 17
  },
  {
    id: 'sample-18',
    type: 'found',
    title: 'Brown Handbag',
    category: 'Bags',
    place: 'Model Town',
    date: '2026-12-14',
    description: 'A brown handbag found in a public area.',
    image: photoSet.bag,
    contactName: 'Zoya',
    created: 18
  },
  {
    id: 'sample-19',
    type: 'found',
    title: 'Silver Bracelet',
    category: 'Accessories',
    place: 'University Grounds',
    date: '2026-12-13',
    description: 'A silver bracelet found near the university grounds.',
    image: photoSet.watch,
    contactName: 'Rayan',
    created: 19
  },
  {
    id: 'sample-20',
    type: 'found',
    title: 'Black Umbrella',
    category: 'Other',
    place: 'Railway Station',
    date: '2026-12-12',
    description: 'A black folding umbrella found near the station entrance.',
    image: photoSet.backpack,
    contactName: 'Laiba',
    created: 20
  }
];

if (sampleItems.length !== 20) {
  console.warn(`FindIt demo data expected 20 records, found ${sampleItems.length}.`);
}

const storage = {
  read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },

  write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

let userItems = storage.read('findit-items', []);
let savedIds = storage.read('findit-saved', []);
let currentItems = [...userItems, ...sampleItems];

const itemGrid = document.getElementById('items-grid');
const savedGrid = document.getElementById('saved-grid');
const toast = document.getElementById('toast');
const dialog = document.getElementById('item-dialog');

let toastTimer;

function safeText(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function formatDate(value) {
  if (!value) return 'Date not added';

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date(`${value}T12:00:00`));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

function updateSavedCount() {
  document.getElementById('saved-count').textContent = savedIds.length;
}

function cardMarkup(item) {
  const isSaved = savedIds.includes(item.id);

  return `
    <article class="item-card">
      <button
        class="save-item ${isSaved ? 'is-saved' : ''}"
        data-save="${safeText(item.id)}"
        aria-label="${isSaved ? 'Remove saved item' : 'Save item'}"
      >
        ${isSaved ? '♥' : '♡'}
      </button>

      <button
        class="item-image"
        data-detail="${safeText(item.id)}"
        aria-label="View ${safeText(item.title)}"
      >
        <img
          loading="lazy"
          src="${safeText(item.image || photoSet.notebook)}"
          alt="${safeText(item.title)}"
        >

        <span class="item-type ${item.type}">
          ${item.type === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'}
        </span>
      </button>

      <div class="item-card-copy">
        <div class="item-meta">
          <span>${safeText(item.category)}</span>
          <span>${formatDate(item.date)}</span>
        </div>

        <h3>${safeText(item.title)}</h3>

        <p class="item-place">
          ⌖ ${safeText(item.place)}
        </p>

        <p class="item-description">
          ${safeText(item.description)}
        </p>

        <button
          class="item-detail-link"
          data-detail="${safeText(item.id)}"
        >
          View details <span>↗</span>
        </button>
      </div>
    </article>
  `;
}

function renderGrid(target, items, emptyTarget) {
  target.innerHTML = items.map(cardMarkup).join('');

  if (emptyTarget) {
    emptyTarget.classList.toggle('hidden', items.length > 0);
  }
}

function getFilters() {
  const query = document
    .getElementById('search-items')
    .value.trim()
    .toLowerCase();

  const category = document.getElementById('category-filter').value;
  const type = document.getElementById('type-filter').value;

  return currentItems.filter((item) => {
    const textMatch = !query ||
      `${item.title} ${item.place} ${item.description} ${item.category}`
        .toLowerCase()
        .includes(query);

    return (
      textMatch &&
      (category === 'all' || item.category === category) &&
      (type === 'all' || item.type === type)
    );
  });
}

function renderDiscover() {
  const filtered = getFilters();

  renderGrid(
    itemGrid,
    filtered,
    document.getElementById('empty-message')
  );

  bindCardActions(itemGrid);
}

function renderSaved() {
  const saved = currentItems.filter((item) =>
    savedIds.includes(item.id)
  );

  renderGrid(
    savedGrid,
    saved,
    document.getElementById('saved-empty')
  );

  bindCardActions(savedGrid);
}

function bindCardActions(root) {
  root.querySelectorAll('[data-save]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.save;

      savedIds = savedIds.includes(id)
        ? savedIds.filter((saved) => saved !== id)
        : [...savedIds, id];

      storage.write('findit-saved', savedIds);

      updateSavedCount();
      renderDiscover();
      renderSaved();

      showToast(
        savedIds.includes(id)
          ? 'Saved for later.'
          : 'Removed from your saved items.'
      );
    });
  });

  root.querySelectorAll('[data-detail]').forEach((button) => {
    button.addEventListener('click', () => {
      openItem(button.dataset.detail);
    });
  });
}

function openItem(id) {
  const item = currentItems.find((entry) => entry.id === id);

  if (!item) return;

  document.getElementById('dialog-content').innerHTML = `
    <div class="dialog-photo">
      <img
        src="${safeText(item.image || photoSet.notebook)}"
        alt="${safeText(item.title)}"
      >
    </div>

    <div class="dialog-copy">
      <span class="item-type ${item.type}">
        ${item.type === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'}
      </span>

      <p class="dialog-category">
        ${safeText(item.category)} · ${formatDate(item.date)}
      </p>

      <h2>${safeText(item.title)}</h2>

      <p class="dialog-place">
        ⌖ ${safeText(item.place)}
      </p>

      <p>${safeText(item.description)}</p>

      <div class="dialog-owner">
        <span class="owner-avatar">
          ${safeText(item.contactName.slice(0, 1).toUpperCase())}
        </span>

        <span>
          <strong>Shared by ${safeText(item.contactName)}</strong>
          <small>Community member · demo profile</small>
        </span>
      </div>

      <div class="dialog-safety">
        For your safety, verify ownership using a detail not shown
        in this listing. Arrange any handover in a public place.
      </div>

      <button class="button button-dark dialog-contact" id="demo-contact">
        Request a safe connection <span>↗</span>
      </button>
    </div>
  `;

  dialog.showModal();

  document.getElementById('demo-contact').addEventListener('click', () => {
    dialog.close();
    showToast('Demo only — secure messaging is not connected yet.');
  });
}

function setView(name) {
  document.querySelectorAll('.app-view').forEach((view) => {
    view.classList.toggle('active', view.id === `view-${name}`);
  });

  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.view === name);
  });

  if (name === 'saved') {
    renderSaved();
  }

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

document.querySelectorAll('[data-view]').forEach((button) => {
  button.addEventListener('click', () => {
    setView(button.dataset.view);
  });
});

document.querySelectorAll('[data-open-report]').forEach((button) => {
  button.addEventListener('click', () => {
    setView('report');

    document.getElementById('report-type').value =
      button.dataset.openReport;
  });
});

document.querySelectorAll('.nav-tab').forEach((button) => {
  button.addEventListener('click', () => {
    setView(button.dataset.view);
  });
});

['search-items', 'category-filter', 'type-filter'].forEach((id) => {
  const element = document.getElementById(id);

  element.addEventListener(
    id === 'search-items' ? 'input' : 'change',
    renderDiscover
  );
});

document.getElementById('clear-filters').addEventListener('click', () => {
  document.getElementById('search-items').value = '';
  document.getElementById('category-filter').value = 'all';
  document.getElementById('type-filter').value = 'all';

  renderDiscover();
});

document.getElementById('dialog-close').addEventListener('click', () => {
  dialog.close();
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});

document.getElementById('report-form').addEventListener('submit', (event) => {
  event.preventDefault();

  const form = event.currentTarget;

  if (!form.reportValidity()) return;

  const values = Object.fromEntries(
    new FormData(form).entries()
  );

  const item = {
    id: `local-${Date.now()}`,
    type: values.type,
    category: values.category,
    title: values.title.trim(),
    place: values.place.trim(),
    date: values.date,
    description: values.description.trim(),
    image: values.image.trim() || photoSet.notebook,
    contactName: values.contactName.trim(),
    created: Date.now()
  };

  userItems = [item, ...userItems];
  currentItems = [...userItems, ...sampleItems];

  storage.write('findit-items', userItems);

  form.reset();

  renderDiscover();
  updateSavedCount();
  setView('discover');

  showToast('Your report has been added to this browser.');
});

const dateInput = document.querySelector('input[name="date"]');

if (dateInput) {
  dateInput.value = new Date().toISOString().slice(0, 10);
}

updateSavedCount();
renderDiscover();

const requestedMode = new URLSearchParams(location.search).get('mode');

if (requestedMode === 'lost' || requestedMode === 'found') {
  setView('report');

  document.getElementById('report-type').value = requestedMode;
}