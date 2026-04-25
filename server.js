const http = require("http");
const fs = require("fs/promises");
const path = require("path");
const { URL } = require("url");

const START_PORT = Number(process.env.PORT || 7000);
const HOST = process.env.HOST || "127.0.0.1";
const MAX_PORT_ATTEMPTS = Number(process.env.MAX_PORT_ATTEMPTS || 10);
const PUBLIC_DIR = path.join(__dirname, "public");
const API_BASE = "https://trip-backend-65232427280.asia-south1.run.app/api";
const CACHE_TTL_MS = Number(process.env.CACHE_TTL_MS || 60_000);
const cache = new Map();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function clearExpiredCache() {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (value.expiresAt <= now) {
      cache.delete(key);
    }
  }
}

function buildApiUrl(endpoint, query = {}) {
  const url = new URL(`${API_BASE}${endpoint}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url;
}

async function fetchApi(endpoint, query = {}, ttl = CACHE_TTL_MS) {
  const url = buildApiUrl(endpoint, query);
  const key = url.toString();
  const now = Date.now();

  clearExpiredCache();

  const cached = cache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const response = await fetch(url, {
    headers: {
      Accept: "application/json"
    }
  });

  const raw = await response.text();
  let data;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = { raw };
  }

  if (!response.ok) {
    const message = data?.message || `Upstream request failed with status ${response.status}`;
    const error = new Error(message);
    error.statusCode = response.status;
    throw error;
  }

  cache.set(key, {
    data,
    expiresAt: now + ttl
  });

  return data;
}

function toNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function parseDurationDays(duration) {
  if (!duration) {
    return 99;
  }
  const match = String(duration).match(/(\d+)/);
  return match ? Number(match[1]) : 99;
}

function normalizeTrip(raw = {}) {
  const images = Array.isArray(raw.images) ? raw.images : [];
  const image =
    raw.imageUrl ||
    images.find(Boolean) ||
    raw.destinationEntity?.imageUrl ||
    "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1400&q=80";

  return {
    id: raw.id,
    title: raw.title || raw.name || "Untitled Journey",
    shortDescription: raw.shortDescription || raw.description || "Curated travel experience.",
    destination: raw.destinationEntity?.name || raw.destination || raw.location || "India",
    imageUrl: image,
    price: toNumber(raw.price),
    originalPrice: toNumber(raw.originalPrice),
    duration: raw.duration || "Custom Duration",
    difficulty: raw.difficulty || "Flexible",
    rating: toNumber(raw.rating, 4.5),
    reviewCount: toNumber(raw.reviewCount),
    category: raw.category || raw.activityType || "Tour",
    highlights: Array.isArray(raw.highlights) ? raw.highlights.slice(0, 3) : [],
    featured: Boolean(raw.isFeatured),
    popular: Boolean(raw.isPopular),
    trending: Boolean(raw.isTrending),
    activityType: raw.activityType || "Travel"
  };
}

function normalizeDestination(raw = {}) {
  return {
    id: raw.id,
    name: raw.name || "Destination",
    slug: raw.slug || "",
    region: raw.region || raw.country || "",
    country: raw.country || "",
    imageUrl:
      raw.imageUrl ||
      "https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=1400&q=80",
    tripCount: toNumber(raw.tripCount),
    featured: Boolean(raw.isFeatured)
  };
}

function normalizeHotel(raw = {}) {
  return {
    id: raw.id,
    name: raw.name || "Boutique Stay",
    description: raw.description || "Handpicked comfort for your journey.",
    imageUrl:
      raw.imageUrl ||
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1400&q=80",
    city: raw.city || raw.location || raw.destination || "India",
    country: raw.country || "",
    location: raw.location || "",
    destination: raw.destination || raw.city || "",
    rating: toNumber(raw.rating, 4.2),
    reviewCount: toNumber(raw.reviewCount),
    pricePerNight: toNumber(raw.pricePerNight),
    type: raw.type || "Hotel",
    amenities: Array.isArray(raw.amenities) ? raw.amenities.slice(0, 6) : [],
    boutique: Boolean(raw.isBoutique),
    featured: Boolean(raw.isFeatured)
  };
}

function sortTrips(items, sortKey) {
  const cloned = [...items];
  switch (sortKey) {
    case "price-low":
      return cloned.sort((a, b) => a.price - b.price);
    case "price-high":
      return cloned.sort((a, b) => b.price - a.price);
    case "rating":
      return cloned.sort((a, b) => b.rating - a.rating);
    case "duration":
      return cloned.sort((a, b) => parseDurationDays(a.duration) - parseDurationDays(b.duration));
    case "featured":
    default:
      return cloned.sort((a, b) => {
        const aScore = (a.featured ? 3 : 0) + (a.popular ? 2 : 0) + (a.trending ? 1 : 0);
        const bScore = (b.featured ? 3 : 0) + (b.popular ? 2 : 0) + (b.trending ? 1 : 0);
        return bScore - aScore;
      });
  }
}

function filterTrips(items, query) {
  const destinationQuery = String(query.destination || "").trim().toLowerCase();
  const maxBudget = toNumber(query.maxBudget, 0);

  return items.filter((trip) => {
    if (destinationQuery) {
      const destinationText = `${trip.destination} ${trip.title}`.toLowerCase();
      if (!destinationText.includes(destinationQuery)) {
        return false;
      }
    }

    if (maxBudget > 0 && trip.price > 0 && trip.price > maxBudget) {
      return false;
    }

    return true;
  });
}

async function handlePackages(reqUrl, res) {
  const page = Math.max(0, toNumber(reqUrl.searchParams.get("page"), 0));
  const size = Math.min(36, Math.max(1, toNumber(reqUrl.searchParams.get("size"), 12)));
  const q = (reqUrl.searchParams.get("q") || "").trim();
  const category = (reqUrl.searchParams.get("category") || "").trim();
  const sort = (reqUrl.searchParams.get("sort") || "featured").trim();
  const mode = (reqUrl.searchParams.get("mode") || "").trim().toLowerCase();

  let items = [];
  let total = 0;
  let pages = 1;

  if (q) {
    const payload = await fetchApi("/trips/search", { q });
    const rawItems = Array.isArray(payload) ? payload : [];
    items = rawItems.map(normalizeTrip);
    total = items.length;
    pages = 1;
  } else if (["featured", "popular", "trending"].includes(mode)) {
    const payload = await fetchApi(`/trips/${mode}`);
    const rawItems = Array.isArray(payload) ? payload : [];
    items = rawItems.map(normalizeTrip);
    total = items.length;
    pages = 1;
  } else {
    const payload = await fetchApi("/trips/paginated", {
      page,
      size,
      category: category && category !== "All" ? category : undefined
    });

    const rawItems = Array.isArray(payload?.content) ? payload.content : [];
    items = rawItems.map(normalizeTrip);
    total = toNumber(payload?.totalElements, items.length);
    pages = Math.max(1, toNumber(payload?.totalPages, 1));
  }

  items = filterTrips(items, {
    destination: reqUrl.searchParams.get("destination"),
    maxBudget: reqUrl.searchParams.get("maxBudget")
  });

  items = sortTrips(items, sort);

  sendJson(res, 200, {
    items,
    total,
    page,
    pages,
    sort,
    category: category || "All",
    query: q
  });
}

async function handleCategories(res) {
  const payload = await fetchApi("/trips/categories");
  sendJson(res, 200, {
    categories: Array.isArray(payload?.categories) ? payload.categories : [],
    counts: payload?.counts || {}
  });
}

async function handleDestinations(res) {
  const payload = await fetchApi("/destinations", {}, 5 * 60_000);
  const items = Array.isArray(payload) ? payload.map(normalizeDestination) : [];
  sendJson(res, 200, { items });
}

async function handleHotels(reqUrl, res) {
  const destinationId = reqUrl.searchParams.get("destinationId");
  const payload = await fetchApi("/hotels", destinationId ? { destinationId } : {}, 3 * 60_000);
  let items = Array.isArray(payload) ? payload.map(normalizeHotel) : [];

  const cityQuery = (reqUrl.searchParams.get("city") || "").trim().toLowerCase();
  if (cityQuery) {
    items = items.filter((hotel) =>
      `${hotel.city} ${hotel.destination} ${hotel.name}`.toLowerCase().includes(cityQuery)
    );
  }

  sendJson(res, 200, { items });
}

function handleSiteInfo(res) {
  sendJson(res, 200, {
    brand: "YlooTrips",
    support: {
      whatsapp: "+91 84278 31127",
      whatsappUrl: "https://wa.me/918427831127",
      email: "connectylootrips@gmail.com"
    },
    source: {
      website: "https://www.ylootrips.com/",
      backend: API_BASE
    }
  });
}

async function serveStatic(reqPath, res) {
  const safePath = reqPath === "/" ? "/index.html" : reqPath;
  const normalized = path
    .normalize(safePath)
    .replace(/^([.]{2}[/\\])+/, "")
    .replace(/^\//, "");

  let filePath = path.join(PUBLIC_DIR, normalized);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();

    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-store" : "public, max-age=600"
    });
    res.end(file);
  } catch (error) {
    if (!path.extname(normalized)) {
      const fallbackPath = path.join(PUBLIC_DIR, "index.html");
      const fallback = await fs.readFile(fallbackPath);
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store"
      });
      res.end(fallback);
      return;
    }

    sendJson(res, 404, { error: "Not found" });
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url, `http://${req.headers.host}`);

    if (reqUrl.pathname === "/health") {
      sendJson(res, 200, { status: "ok", uptime: process.uptime() });
      return;
    }

    if (reqUrl.pathname === "/" || reqUrl.pathname === "/index.html") {
      await serveStatic("/agent.html", res);
      return;
    }

    if (reqUrl.pathname === "/agent" || reqUrl.pathname === "/agent/") {
      await serveStatic("/agent.html", res);
      return;
    }

    if (reqUrl.pathname === "/huddle" || reqUrl.pathname === "/huddle/") {
      await serveStatic("/huddle.html", res);
      return;
    }

    if (reqUrl.pathname === "/api/packages") {
      await handlePackages(reqUrl, res);
      return;
    }

    if (reqUrl.pathname === "/api/categories") {
      await handleCategories(res);
      return;
    }

    if (reqUrl.pathname === "/api/destinations") {
      await handleDestinations(res);
      return;
    }

    if (reqUrl.pathname === "/api/hotels") {
      await handleHotels(reqUrl, res);
      return;
    }

    if (reqUrl.pathname === "/api/site") {
      handleSiteInfo(res);
      return;
    }

    await serveStatic(reqUrl.pathname, res);
  } catch (error) {
    const status = error.statusCode || 500;
    sendJson(res, status, {
      error: error.message || "Unexpected server error"
    });
  }
});

function listenWithFallback(port, attempt = 0) {
  const onError = (error) => {
    cleanup();

    const shouldTryNextPort =
      (error.code === "EADDRINUSE" || error.code === "EACCES") &&
      attempt < MAX_PORT_ATTEMPTS;

    if (shouldTryNextPort) {
      const nextPort = port + 1;
      console.warn(
        `Port ${port} unavailable (${error.code}). Retrying on port ${nextPort}...`
      );
      listenWithFallback(nextPort, attempt + 1);
      return;
    }

    console.error(`Failed to start server: ${error.message}`);
    console.error(
      "Try: PORT=3001 npm start  (or another free port) if this keeps happening."
    );
    process.exit(1);
  };

  const onListening = () => {
    cleanup();
    const address = server.address();
    const activePort =
      address && typeof address === "object" && typeof address.port === "number"
        ? address.port
        : port;
    const hostForDisplay =
      HOST === "0.0.0.0" || HOST === "127.0.0.1" || HOST === "::1" ? "localhost" : HOST;
    console.log(`ARIA agent running on http://${hostForDisplay}:${activePort}`);
  };

  const cleanup = () => {
    server.off("error", onError);
    server.off("listening", onListening);
  };

  server.once("error", onError);
  server.once("listening", onListening);
  server.listen(port, HOST);
}

listenWithFallback(START_PORT);
