const state = {
  activeTab: "packages",
  categories: [],
  destinations: [],
  packages: [],
  hotels: [],
  selectedCategory: "All",
  selectedSort: "featured",
  query: "",
  destinationQuery: "",
  maxBudget: "",
  page: 0,
  size: 18,
  totalTrips: 0
};

const ui = {
  tabButtons: [...document.querySelectorAll(".tab-btn")],
  searchForm: document.getElementById("search-form"),
  destinationInput: document.getElementById("destination-input"),
  keywordInput: document.getElementById("keyword-input"),
  budgetInput: document.getElementById("budget-input"),
  sortSelect: document.getElementById("sort-select"),
  resetBtn: document.getElementById("reset-btn"),
  statusLine: document.getElementById("status-line"),
  packageGrid: document.getElementById("package-grid"),
  hotelGrid: document.getElementById("hotel-grid"),
  flightsPanel: document.getElementById("flights-panel"),
  destinationChips: document.getElementById("destination-chips"),
  categoryFilters: document.getElementById("category-filters"),
  tripCount: document.getElementById("trip-count"),
  destinationCount: document.getElementById("destination-count"),
  bookingForm: document.getElementById("track-booking-form"),
  bookingRefInput: document.getElementById("booking-ref-input"),
  packageTemplate: document.getElementById("package-card-template"),
  hotelTemplate: document.getElementById("hotel-card-template")
};

const API = {
  packages: "/api/packages",
  categories: "/api/categories",
  destinations: "/api/destinations",
  hotels: "/api/hotels"
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatPrice(value) {
  const price = Number(value);
  if (!Number.isFinite(price) || price <= 0) {
    return "Price on request";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price);
}

function setStatus(text, tone = "") {
  ui.statusLine.classList.remove("error-state", "loading-state");
  if (tone === "error") {
    ui.statusLine.classList.add("error-state");
  }
  if (tone === "loading") {
    ui.statusLine.classList.add("loading-state");
  }
  ui.statusLine.textContent = text;
}

async function apiGet(endpoint, query = {}) {
  const url = new URL(endpoint, window.location.origin);
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url.toString());
  const json = await response.json();
  if (!response.ok) {
    throw new Error(json.error || "Unable to fetch data");
  }
  return json;
}

function setActiveTab(tab) {
  state.activeTab = tab;
  ui.tabButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });

  const showPackages = tab === "packages";
  const showHotels = tab === "hotels";
  const showFlights = tab === "flights";

  ui.packageGrid.classList.toggle("hidden", !showPackages);
  ui.hotelGrid.classList.toggle("hidden", !showHotels);
  ui.flightsPanel.classList.toggle("hidden", !showFlights);

  if (showPackages) {
    renderPackages();
  } else if (showHotels) {
    renderHotels();
  } else {
    setStatus("Flights tab ready. Lead flow is connected to your WhatsApp booking channel.");
  }
}

function renderDestinationChips() {
  const popular = [...state.destinations]
    .sort((a, b) => (b.tripCount || 0) - (a.tripCount || 0))
    .slice(0, 14);

  ui.destinationChips.innerHTML = "";

  if (!popular.length) {
    ui.destinationChips.innerHTML = '<p class="empty-state">No destinations available right now.</p>';
    return;
  }

  for (const destination of popular) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = `${destination.name}${destination.tripCount ? ` (${destination.tripCount})` : ""}`;
    button.addEventListener("click", () => {
      ui.destinationInput.value = destination.name;
      state.destinationQuery = destination.name;
      if (state.activeTab !== "packages") {
        setActiveTab("packages");
      }
      loadPackages();
    });

    ui.destinationChips.appendChild(button);
  }
}

function renderCategoryFilters() {
  const categories = ["All", ...state.categories];
  ui.categoryFilters.innerHTML = "";

  for (const category of categories) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `category-btn${category === state.selectedCategory ? " active" : ""}`;
    button.textContent = category;
    button.addEventListener("click", () => {
      state.selectedCategory = category;
      loadPackages();
    });
    ui.categoryFilters.appendChild(button);
  }
}

function renderPackages() {
  ui.packageGrid.innerHTML = "";

  if (!state.packages.length) {
    ui.packageGrid.innerHTML = '<div class="empty-state">No packages match your filters.</div>';
    return;
  }

  for (const trip of state.packages) {
    const node = ui.packageTemplate.content.firstElementChild.cloneNode(true);

    const media = node.querySelector(".card-media");
    const categoryPill = node.querySelector(".category-pill");
    const cardMeta = node.querySelector(".card-meta");
    const title = node.querySelector(".card-title");
    const desc = node.querySelector(".card-desc");
    const highlightsRow = node.querySelector(".highlights-row");
    const priceWrap = node.querySelector(".price-wrap");
    const viewLink = node.querySelector(".card-link");

    media.src = trip.imageUrl;
    media.alt = trip.title;

    categoryPill.textContent = trip.category || trip.activityType || "Tour";
    cardMeta.textContent = `${trip.destination} • ${trip.duration} • ⭐ ${Number(trip.rating || 0).toFixed(1)} (${trip.reviewCount || 0})`;
    title.textContent = trip.title;
    desc.textContent = trip.shortDescription;

    highlightsRow.innerHTML = "";
    (trip.highlights || []).slice(0, 3).forEach((item) => {
      const span = document.createElement("span");
      span.className = "highlight-pill";
      span.textContent = item;
      highlightsRow.appendChild(span);
    });

    const currentPrice = formatPrice(trip.price);
    if (trip.originalPrice > trip.price && trip.price > 0) {
      priceWrap.innerHTML = `<span class="price-main">${escapeHtml(currentPrice)}</span><span class="price-old">${escapeHtml(formatPrice(trip.originalPrice))}</span>`;
    } else {
      priceWrap.innerHTML = `<span class="price-main">${escapeHtml(currentPrice)}</span>`;
    }

    viewLink.href = `https://www.ylootrips.com/trips/${encodeURIComponent(trip.id)}`;
    viewLink.textContent = "View";

    ui.packageGrid.appendChild(node);
  }
}

function renderHotels() {
  ui.hotelGrid.innerHTML = "";

  if (!state.hotels.length) {
    ui.hotelGrid.innerHTML = '<div class="empty-state">No hotels found at the moment.</div>';
    return;
  }

  for (const hotel of state.hotels) {
    const node = ui.hotelTemplate.content.firstElementChild.cloneNode(true);
    const media = node.querySelector(".card-media");
    const badge = node.querySelector(".hotel-pill");
    const title = node.querySelector(".card-title");
    const meta = node.querySelector(".card-meta");
    const desc = node.querySelector(".card-desc");
    const priceWrap = node.querySelector(".price-wrap");
    const bookLink = node.querySelector(".card-link");

    media.src = hotel.imageUrl;
    media.alt = hotel.name;
    badge.textContent = hotel.boutique ? "Boutique" : hotel.type || "Hotel";
    title.textContent = hotel.name;
    meta.textContent = `${hotel.city}${hotel.country ? `, ${hotel.country}` : ""} • ⭐ ${Number(hotel.rating || 0).toFixed(1)}`;
    desc.textContent = hotel.description;
    priceWrap.innerHTML = `<span class="price-main">${escapeHtml(formatPrice(hotel.pricePerNight))}</span>`;

    const query = encodeURIComponent(`Hi YlooTrips, I want hotel booking for ${hotel.name}`);
    bookLink.href = `https://wa.me/918427831127?text=${query}`;
    bookLink.textContent = "Book";

    ui.hotelGrid.appendChild(node);
  }
}

async function loadCategories() {
  const response = await apiGet(API.categories);
  state.categories = Array.isArray(response.categories) ? response.categories : [];
  renderCategoryFilters();
}

async function loadDestinations() {
  const response = await apiGet(API.destinations);
  state.destinations = Array.isArray(response.items) ? response.items : [];
  ui.destinationCount.textContent = String(state.destinations.length || 0);
  renderDestinationChips();
}

async function loadHotels() {
  const response = await apiGet(API.hotels, {
    city: state.destinationQuery
  });
  state.hotels = Array.isArray(response.items) ? response.items : [];

  if (state.activeTab === "hotels") {
    setStatus(`Found ${state.hotels.length} stays.`);
  }

  renderHotels();
}

async function loadPackages() {
  setStatus("Loading live packages...", "loading");

  state.query = ui.keywordInput.value.trim();
  state.destinationQuery = ui.destinationInput.value.trim();
  state.maxBudget = ui.budgetInput.value.trim();

  try {
    const response = await apiGet(API.packages, {
      page: state.page,
      size: state.size,
      q: state.query,
      destination: state.destinationQuery,
      maxBudget: state.maxBudget,
      category: state.selectedCategory,
      sort: state.selectedSort
    });

    state.packages = Array.isArray(response.items) ? response.items : [];
    state.totalTrips = Number(response.total || state.packages.length || 0);

    ui.tripCount.textContent = String(state.totalTrips || state.packages.length || 0);

    setStatus(
      `Showing ${state.packages.length} packages${state.query ? ` for “${state.query}”` : ""}${
        state.selectedCategory !== "All" ? ` in ${state.selectedCategory}` : ""
      }.`
    );

    renderCategoryFilters();
    if (state.activeTab === "packages") {
      renderPackages();
    }
  } catch (error) {
    console.error(error);
    state.packages = [];
    setStatus(error.message || "Unable to load packages.", "error");
    renderPackages();
  }
}

function resetFilters() {
  state.selectedCategory = "All";
  state.selectedSort = "featured";
  state.query = "";
  state.destinationQuery = "";
  state.maxBudget = "";
  state.page = 0;

  ui.keywordInput.value = "";
  ui.destinationInput.value = "";
  ui.budgetInput.value = "";
  ui.sortSelect.value = "featured";

  loadPackages();
}

function bindEvents() {
  ui.tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveTab(btn.dataset.tab);
      if (btn.dataset.tab === "hotels") {
        loadHotels();
      }
    });
  });

  ui.searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.page = 0;

    if (state.activeTab === "hotels") {
      loadHotels();
      return;
    }

    if (state.activeTab === "flights") {
      setStatus("Flights flow is enabled through WhatsApp quote support.");
      return;
    }

    loadPackages();
  });

  ui.sortSelect.addEventListener("change", () => {
    state.selectedSort = ui.sortSelect.value;
    loadPackages();
  });

  ui.resetBtn.addEventListener("click", resetFilters);

  ui.bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const ref = ui.bookingRefInput.value.trim();
    const url = ref
      ? `https://www.ylootrips.com/my-booking?ref=${encodeURIComponent(ref)}`
      : "https://www.ylootrips.com/my-booking";
    window.open(url, "_blank", "noopener,noreferrer");
  });
}

async function init() {
  bindEvents();
  setActiveTab("packages");

  try {
    await Promise.all([loadCategories(), loadDestinations(), loadHotels()]);
    await loadPackages();
  } catch (error) {
    console.error(error);
    setStatus("Unable to initialize app from backend. Please try again.", "error");
  }
}

init();
