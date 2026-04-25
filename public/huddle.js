const state = {
  meetings: [],
  owners: [],
  actions: [],
  packages: [],
  hotels: [],
  destinations: [],
  site: null,
  selectedMeeting: null,
  lastUpdated: null
};

const API = {
  packages: "/api/packages",
  hotels: "/api/hotels",
  destinations: "/api/destinations",
  site: "/api/site"
};

const colorPalette = ["#4f7cff", "#7c5cfc", "#00d4aa", "#f5a623", "#ff5c6c"];

function apiGet(endpoint, query = {}) {
  const url = new URL(endpoint, window.location.origin);
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return fetch(url.toString()).then(async (response) => {
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || "Unable to fetch live data");
    }
    return payload;
  });
}

function makeInitials(value) {
  const clean = String(value || "").trim();
  if (!clean) {
    return "NA";
  }

  const parts = clean.split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0].toUpperCase()).join("");
}

function pickColor(seed) {
  const text = String(seed || "");
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(index);
    hash |= 0;
  }
  return colorPalette[Math.abs(hash) % colorPalette.length];
}

function statusFromTrip(trip) {
  if (trip.featured) {
    return { statusClass: "done", statusLabel: "Featured" };
  }
  if (trip.popular) {
    return { statusClass: "progress", statusLabel: "Popular" };
  }
  if (trip.trending) {
    return { statusClass: "todo", statusLabel: "Trending" };
  }
  return { statusClass: "todo", statusLabel: "Live" };
}

function toMoney(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    return "Price on request";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);
}

function mapTripsToMeetings(items) {
  return items.map((trip) => {
    const owner = trip.category || trip.activityType || "General";
    const { statusClass, statusLabel } = statusFromTrip(trip);

    return {
      id: String(trip.id),
      title: trip.title || "Untitled",
      date: "Live",
      owner,
      ownerInit: makeInitials(owner),
      ownerColor: pickColor(owner),
      platform: trip.destination || "Unknown",
      duration: trip.duration || "N/A",
      participants: Number.isFinite(Number(trip.reviewCount)) ? Number(trip.reviewCount) : 0,
      status: statusClass,
      statusLabel,
      tags: [trip.category, trip.activityType, trip.destination].filter(Boolean).slice(0, 3),
      source: trip
    };
  });
}

function buildOwners(meetings) {
  const ownerMap = new Map();

  meetings.forEach((meeting) => {
    if (!ownerMap.has(meeting.owner)) {
      ownerMap.set(meeting.owner, {
        name: meeting.owner,
        init: meeting.ownerInit,
        color: meeting.ownerColor,
        bg: `${meeting.ownerColor}2e`,
        total: 0,
        done: 0
      });
    }

    const owner = ownerMap.get(meeting.owner);
    owner.total += 1;
    if (meeting.status === "done") {
      owner.done += 1;
    }
  });

  return [...ownerMap.values()].sort((a, b) => b.total - a.total);
}

function buildActions(meetings) {
  let actionId = 1;
  const items = [];

  meetings.forEach((meeting) => {
    const highlights = Array.isArray(meeting.source.highlights) ? meeting.source.highlights : [];
    highlights.slice(0, 2).forEach((highlight) => {
      items.push({
        id: actionId,
        text: `${meeting.title}: ${highlight}`,
        owner: meeting.owner,
        ownerInit: meeting.ownerInit,
        ownerColor: `${meeting.ownerColor}2e`,
        ownerTextColor: meeting.ownerColor,
        due: "Live",
        done: false,
        meeting: meeting.title
      });
      actionId += 1;
    });
  });

  return items;
}

function setUserFromSource() {
  const name = document.getElementById("userName");
  const role = document.getElementById("userRole");
  const avatar = document.querySelector(".sidebar .avatar");

  const displayName = "Leadership Team";
  const initials = makeInitials(displayName);

  if (name) {
    name.textContent = displayName;
  }
  if (role) {
    role.textContent = "API Connected";
  }
  if (avatar) {
    avatar.textContent = initials;
  }
}

function setList(el, values, formatter) {
  if (!el) {
    return;
  }

  if (!values.length) {
    el.innerHTML = "<li>No live data available.</li>";
    return;
  }

  el.innerHTML = values.map((item) => `<li>${formatter(item)}</li>`).join("");
}

function renderStats() {
  const totalEl = document.getElementById("totalMeetingsValue");
  const totalSubEl = document.getElementById("totalMeetingsSub");
  const doneEl = document.getElementById("actionItemsDoneValue");
  const doneSubEl = document.getElementById("actionItemsDoneSub");
  const summaryEl = document.getElementById("aiSummariesValue");
  const summarySubEl = document.getElementById("aiSummariesSub");
  const overdueEl = document.getElementById("overdueTasksValue");
  const overdueSubEl = document.getElementById("overdueTasksSub");

  const totalMeetings = state.meetings.length;
  const totalActions = state.actions.length;
  const doneActions = state.actions.filter((item) => item.done).length;
  const completion = totalActions ? Math.round((doneActions / totalActions) * 100) : 0;
  const flagged = state.meetings.filter((meeting) => meeting.status !== "done").length;

  if (totalEl) {
    totalEl.textContent = String(totalMeetings);
  }
  if (totalSubEl) {
    totalSubEl.textContent = `${state.destinations.length} live destinations tracked`;
  }
  if (doneEl) {
    doneEl.textContent = `${completion}%`;
  }
  if (doneSubEl) {
    doneSubEl.textContent = `${doneActions}/${totalActions} highlight actions completed`;
  }
  if (summaryEl) {
    summaryEl.textContent = String(totalMeetings);
  }
  if (summarySubEl) {
    summarySubEl.textContent = "Generated from live package records";
  }
  if (overdueEl) {
    overdueEl.textContent = String(flagged);
  }
  if (overdueSubEl) {
    overdueSubEl.textContent = "Records not marked featured";
  }
}

function renderLiveSummary() {
  const title = document.getElementById("liveSummaryTitle");
  const meta = document.getElementById("liveSummaryMeta");
  const decisions = document.getElementById("liveSummaryDecisions");
  const points = document.getElementById("liveSummaryPoints");

  if (title) {
    title.textContent = "Live Leadership Snapshot";
  }
  if (meta) {
    const updated = state.lastUpdated
      ? state.lastUpdated.toLocaleString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          day: "2-digit",
          month: "short",
          year: "numeric"
        })
      : "-";
    meta.textContent = `Updated: ${updated}`;
  }

  const topPackages = state.packages.slice(0, 3);
  const topDestinations = state.destinations.slice(0, 3);

  setList(decisions, topPackages, (trip) => `${trip.title} (${toMoney(trip.price)})`);
  setList(points, topDestinations, (destination) => `${destination.name} · ${destination.tripCount || 0} trips`);
}

function renderAnalytics() {
  const packageCountEl = document.getElementById("analyticsPackages");
  const hotelCountEl = document.getElementById("analyticsHotels");
  const destinationCountEl = document.getElementById("analyticsDestinations");
  const ratingEl = document.getElementById("analyticsRating");
  const chartEl = document.getElementById("analyticsChart");

  if (packageCountEl) {
    packageCountEl.textContent = String(state.packages.length);
  }
  if (hotelCountEl) {
    hotelCountEl.textContent = String(state.hotels.length);
  }
  if (destinationCountEl) {
    destinationCountEl.textContent = String(state.destinations.length);
  }

  const ratings = state.packages.map((item) => Number(item.rating)).filter((value) => Number.isFinite(value));
  const avgRating = ratings.length
    ? (ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(1)
    : "0.0";
  if (ratingEl) {
    ratingEl.textContent = avgRating;
  }

  if (!chartEl) {
    return;
  }

  const ranked = [...state.destinations]
    .sort((a, b) => (Number(b.tripCount) || 0) - (Number(a.tripCount) || 0))
    .slice(0, 7);

  if (!ranked.length) {
    chartEl.innerHTML = '<div style="color:var(--muted);font-size:13px;">No destination chart data available.</div>';
    return;
  }

  const maxCount = Math.max(...ranked.map((item) => Number(item.tripCount) || 0), 1);
  chartEl.innerHTML = ranked
    .map((item, index) => {
      const ratio = ((Number(item.tripCount) || 0) / maxCount) * 100;
      const height = Math.max(8, Math.round(ratio));
      const bg = index === 0 ? "var(--accent3)" : "var(--accent)";
      return `<div class=\"chart-bar-wrap\"><div class=\"chart-bar-inner\" style=\"height:${height}%;background:${bg}\"></div><div class=\"chart-label\">${item.name}</div></div>`;
    })
    .join("");
}

function renderMeetingsTable(data, tbodyId) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) {
    return;
  }

  if (!data.length) {
    tbody.innerHTML =
      '<tr><td colspan="4" style="padding:18px 20px;color:var(--muted)">No live records found.</td></tr>';
    return;
  }

  tbody.innerHTML = data
    .map(
      (meeting) => `
    <tr data-id="${encodeURIComponent(meeting.id)}" onclick="openMeetingDetail(decodeURIComponent(this.dataset.id))">
      <td>
        <div style="font-weight:500;font-size:13px;">${meeting.title}</div>
        <div style="font-size:11px;color:var(--muted);margin-top:2px;">${meeting.tags
          .map((tag) => `<span class="tag tag-blue" style="margin-right:3px;">${tag}</span>`)
          .join("")}</div>
      </td>
      <td style="color:var(--muted);font-size:12px;">${meeting.date}</td>
      <td>
        <div style="display:flex;align-items:center;gap:7px;">
          <div class="avatar" style="width:24px;height:24px;font-size:10px;background:${meeting.ownerColor}">${meeting.ownerInit}</div>
          <span style="font-size:12px;">${meeting.owner}</span>
        </div>
      </td>
      <td><span class="status-pill ${meeting.status}">${meeting.statusLabel}</span></td>
    </tr>`
    )
    .join("");
}

function renderFullMeetings() {
  const tbody = document.getElementById("fullMeetingsTbody");
  if (!tbody) {
    return;
  }

  if (!state.meetings.length) {
    tbody.innerHTML =
      '<tr><td colspan="7" style="padding:18px 20px;color:var(--muted)">No live records available.</td></tr>';
    return;
  }

  tbody.innerHTML = state.meetings
    .map(
      (meeting) => `
    <tr data-id="${encodeURIComponent(meeting.id)}" onclick="openMeetingDetail(decodeURIComponent(this.dataset.id))">
      <td><div style="font-weight:500;">${meeting.title}</div></td>
      <td><span style="font-size:12px;color:var(--muted);">📍 ${meeting.platform}</span></td>
      <td style="color:var(--muted);font-size:12px;">${meeting.date}</td>
      <td style="color:var(--muted);font-size:12px;">${meeting.duration}</td>
      <td style="font-size:12px;">${meeting.participants} reviews</td>
      <td><span class="status-pill ${meeting.status}">${meeting.statusLabel}</span></td>
      <td><button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();openMeetingDetail(decodeURIComponent(this.closest('tr').dataset.id))">View</button></td>
    </tr>`
    )
    .join("");
}

function renderOwners(containerId) {
  const element = document.getElementById(containerId);
  if (!element) {
    return;
  }

  if (!state.owners.length) {
    element.innerHTML = '<div class="owner-item" style="color:var(--muted)">No owner data in live source.</div>';
    return;
  }

  element.innerHTML = state.owners
    .map((owner) => {
      const percent = owner.total ? Math.round((owner.done / owner.total) * 100) : 0;
      return `<div class="owner-item" onclick="showPage('owners')">
      <div class="owner-row">
        <div class="owner-avatar" style="background:${owner.bg};color:${owner.color}">${owner.init}</div>
        <div class="owner-name">${owner.name}</div>
        <div class="owner-count">${owner.done}/${owner.total} featured</div>
      </div>
      <div class="owner-progress-bar">
        <div class="owner-progress-fill" style="width:${percent}%;background:${owner.color}"></div>
      </div>
      <div class="owner-meta"><span>${percent}% featured</span><span>${owner.total - owner.done} live</span></div>
    </div>`;
    })
    .join("");
}

function renderActionItems(containerId, limit) {
  const element = document.getElementById(containerId);
  if (!element) {
    return;
  }

  let data = [...state.actions];
  if (containerId === "allActionsList") {
    const ownerFilter = document.getElementById("actionOwnerFilter");
    const selectedOwner = ownerFilter ? ownerFilter.value : "All owners";
    if (selectedOwner && selectedOwner !== "All owners") {
      data = data.filter((action) => action.owner === selectedOwner);
    }
  }
  if (limit) {
    data = data.slice(0, limit);
  }

  if (!data.length) {
    element.innerHTML = '<div class="action-item"><div class="action-text">No real action items available in source data.</div></div>';
    return;
  }

  element.innerHTML = data
    .map(
      (action) => `
    <div class="action-item">
      <div class="action-check ${action.done ? "done" : ""}" onclick="toggleAction(${action.id})"></div>
      <div class="action-text ${action.done ? "done" : ""}">${action.text}</div>
      <span class="action-owner" style="background:${action.ownerColor};color:${action.ownerTextColor}">${action.ownerInit}</span>
      <span class="action-due">📅 ${action.due}</span>
    </div>`
    )
    .join("");
}

function renderOwnerDetail() {
  const element = document.getElementById("ownerDetailList");
  if (!element) {
    return;
  }

  if (!state.owners.length) {
    element.innerHTML = '<div class="table-card" style="padding:20px;color:var(--muted)">No owner groups available from live source.</div>';
    return;
  }

  element.innerHTML = state.owners
    .map((owner) => {
      const ownerActions = state.actions.filter((action) => action.owner === owner.name);
      const percent = owner.total ? Math.round((owner.done / owner.total) * 100) : 0;
      return `<div class="table-card" style="margin-bottom:16px;padding:0;overflow:hidden;">
      <div style="padding:16px 20px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,rgba(79,124,255,0.04),transparent)">
        <div class="owner-avatar" style="width:40px;height:40px;font-size:14px;background:${owner.bg};color:${owner.color}">${owner.init}</div>
        <div style="flex:1">
          <div style="font-family:var(--syne);font-size:14px;font-weight:700;">${owner.name}</div>
          <div style="font-size:12px;color:var(--muted);margin-top:2px;">${owner.done}/${owner.total} featured</div>
        </div>
        <div style="text-align:right">
          <div style="font-family:var(--syne);font-size:22px;font-weight:800;color:${owner.color}">${percent}%</div>
          <div style="font-size:11px;color:var(--muted);">highlight ratio</div>
        </div>
      </div>
      <div style="padding:14px 20px;">
        ${
          ownerActions
            .map(
              (action) =>
                `<div class="action-item"><div class="action-check ${action.done ? "done" : ""}"></div><div class="action-text ${action.done ? "done" : ""}">${action.text}</div><span class="action-due">📅 ${action.due}</span><span style="font-size:11px;color:var(--muted);">${action.meeting}</span></div>`
            )
            .join("") || '<div style="color:var(--muted);font-size:13px;padding:8px 0;">No highlight actions</div>'
        }
      </div>
    </div>`;
    })
    .join("");
}

function renderSummaries() {
  const element = document.getElementById("summariesList");
  if (!element) {
    return;
  }

  if (!state.meetings.length) {
    element.innerHTML = '<div class="ai-summary-box">No live summaries available.</div>';
    return;
  }

  element.innerHTML = state.meetings
    .map(
      (meeting) => `
    <div class="ai-summary-box" style="margin-bottom:16px;cursor:pointer;" onclick="openMeetingDetail('${meeting.id}')">
      <div class="ai-summary-header">
        <span class="ai-tag">✨ AI SUMMARY</span>
        <div class="ai-summary-title">${meeting.title}</div>
        <div class="ai-summary-meta">${meeting.platform} · ${meeting.duration}</div>
      </div>
      <div style="color:var(--muted);font-size:13px;line-height:1.6;">
        ${meeting.source.shortDescription || "No description available."}
      </div>
      <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;">
        ${meeting.tags.map((tag) => `<span class="tag tag-blue">${tag}</span>`).join("")}
      </div>
    </div>`
    )
    .join("");
}

function populateOwnerFilter() {
  const filter = document.getElementById("actionOwnerFilter");
  if (!filter) {
    return;
  }

  const selected = filter.value || "All owners";
  const ownerNames = [...new Set(state.owners.map((owner) => owner.name))];

  filter.innerHTML = ["All owners", ...ownerNames]
    .map((name) => `<option ${name === selected ? "selected" : ""}>${name}</option>`)
    .join("");
}

function toggleAction(id) {
  const action = state.actions.find((item) => item.id === id);
  if (!action) {
    return;
  }

  action.done = !action.done;
  renderStats();
  renderActionItems("actionItemsList", 4);
  renderActionItems("allActionsList");
}

function selectSource(element) {
  const sourceContainer = element.closest(".meeting-sources");
  if (!sourceContainer) {
    return;
  }

  sourceContainer.querySelectorAll(".meeting-source").forEach((source) => source.classList.remove("selected"));
  element.classList.add("selected");
}

let recInterval;
let recSeconds = 0;
let recording = false;

function toggleRecording() {
  const button = document.getElementById("recBtn");
  const timer = document.getElementById("recTimer");
  const waveform = document.getElementById("waveform");
  const status = document.getElementById("recStatus");
  const hint = document.getElementById("recHint");

  recording = !recording;

  if (recording) {
    button.textContent = "⏹ Stop Recording";
    button.className = "btn btn-success btn-lg";
    timer.style.display = "block";
    status.style.display = "flex";
    waveform.classList.remove("paused");
    hint.textContent = "Recording in progress… live source stays connected.";
    recSeconds = 0;
    recInterval = setInterval(() => {
      recSeconds += 1;
      const minutes = String(Math.floor(recSeconds / 60)).padStart(2, "0");
      const seconds = String(recSeconds % 60).padStart(2, "0");
      timer.textContent = `${minutes}:${seconds}`;
    }, 1000);
    return;
  }

  clearInterval(recInterval);
  button.textContent = "⏺️ Start Recording";
  button.className = "btn btn-danger btn-lg";
  timer.style.display = "none";
  status.style.display = "none";
  waveform.classList.add("paused");
  hint.textContent = "Bot will auto-join and transcribe your meeting";
  showToast("Recording stopped.");
}

function showPage(id) {
  document.querySelectorAll('.main > [id^="page-"]').forEach((page) => {
    page.style.display = "none";
  });

  const activePage = document.getElementById(`page-${id}`);
  if (activePage) {
    activePage.style.display = "block";
  }

  document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((item) => {
    if (item.getAttribute("onclick") && item.getAttribute("onclick").includes(`'${id}'`)) {
      item.classList.add("active");
    }
  });

  const titles = {
    dashboard: "Dashboard",
    meetings: "Meetings",
    recordings: "Recordings",
    summaries: "AI Summaries",
    owners: "Owner Tracker",
    actions: "Action Items",
    analytics: "Analytics",
    integrations: "Integrations",
    settings: "Settings"
  };

  const pageTitle = document.getElementById("pageTitle");
  if (pageTitle) {
    pageTitle.textContent = titles[id] || id;
  }

  if (id === "meetings") {
    renderFullMeetings();
  }
  if (id === "summaries") {
    renderSummaries();
  }
  if (id === "owners") {
    renderOwnerDetail();
  }
  if (id === "actions") {
    renderActionItems("allActionsList");
  }
}

function filterMeetings(query) {
  const filtered = state.meetings.filter(
    (meeting) =>
      meeting.title.toLowerCase().includes(query.toLowerCase()) ||
      meeting.owner.toLowerCase().includes(query.toLowerCase()) ||
      meeting.platform.toLowerCase().includes(query.toLowerCase())
  );
  renderMeetingsTable(filtered, "meetingsTbody");
}

function openMeetingDetail(id) {
  const meeting = state.meetings.find((item) => item.id === String(id));
  if (!meeting) {
    return;
  }

  state.selectedMeeting = meeting;

  const title = document.getElementById("modalMeetingTitle");
  if (title) {
    title.textContent = meeting.title;
  }

  const decisionList = document.getElementById("modalDecisionList");
  const nextStepsList = document.getElementById("modalNextStepsList");
  const topics = document.getElementById("modalTopics");
  const transcript = document.getElementById("modalTranscriptBox");

  const highlights = Array.isArray(meeting.source.highlights) ? meeting.source.highlights : [];

  setList(decisionList, highlights.slice(0, 3), (item) => item);

  const nextSteps = [
    `Destination: ${meeting.source.destination || "N/A"}`,
    `Price: ${toMoney(meeting.source.price)}`,
    `Rating: ${meeting.source.rating || 0}`
  ];
  setList(nextStepsList, nextSteps, (item) => item);

  if (topics) {
    const tags = meeting.tags.length ? meeting.tags : ["Live"];
    topics.innerHTML = tags.map((tag) => `<span class="tag tag-blue">${tag}</span>`).join("");
  }

  if (transcript) {
    transcript.innerHTML = `
      <p><span class="speaker">Source:</span> ${meeting.source.shortDescription || "No description available."}</p>
      <p><span class="speaker">Duration:</span> ${meeting.source.duration || "N/A"}</p>
      <p><span class="speaker">Location:</span> ${meeting.source.destination || "N/A"}</p>
      <p><span class="speaker">Price:</span> ${toMoney(meeting.source.price)}</p>
      <p><span class="speaker">Rating:</span> ${meeting.source.rating || 0}</p>
    `;
  }

  const meetingActions = state.actions.filter((action) => action.meeting === meeting.title);
  const modalActions = document.getElementById("modalActionItems");
  if (modalActions) {
    modalActions.innerHTML =
      meetingActions
        .map(
          (action) =>
            `<div class="action-item"><div class="action-check ${action.done ? "done" : ""}"></div><div class="action-text ${action.done ? "done" : ""}">${action.text}</div><span class="action-owner" style="background:${action.ownerColor};color:${action.ownerTextColor}">${action.ownerInit}</span><span class="action-due">📅 ${action.due}</span></div>`
        )
        .join("") || '<div style="color:var(--muted);padding:8px 0;font-size:13px;">No live action items for this record.</div>';
  }

  const tabRow = document.querySelector("#meetingModal .tabs");
  if (tabRow) {
    tabRow.querySelectorAll(".tab").forEach((tab) => tab.classList.remove("active"));
    tabRow.querySelector(".tab")?.classList.add("active");
  }
  ["m-summary", "m-transcript", "m-actions"].forEach((tabId, index) => {
    const tab = document.getElementById(tabId);
    if (tab) {
      tab.classList.toggle("active", index === 0);
    }
  });

  openModal("meetingModal");
}

const featureDetails = {
  transcription: {
    title: "📝 Live Transcription",
    body: "<p style=\"color:var(--muted);font-size:14px;line-height:1.7;margin-bottom:16px;\">Live transcription is available when a meeting provider is connected.</p>"
  },
  summary: {
    title: "✨ AI Auto Summary",
    body: "<p style=\"color:var(--muted);font-size:14px;line-height:1.7;margin-bottom:16px;\">Summary panels now use live API records only.</p>"
  },
  actions: {
    title: "✅ Action Item Extractor",
    body: "<p style=\"color:var(--muted);font-size:14px;line-height:1.7;margin-bottom:16px;\">Action items are derived from live highlight fields where available.</p>"
  },
  search: {
    title: "🔍 Smart Search",
    body: "<p style=\"color:var(--muted);font-size:14px;line-height:1.7;margin-bottom:16px;\">Search filters over live records in real time.</p>"
  },
  analytics: {
    title: "📈 Meeting Analytics",
    body: "<p style=\"color:var(--muted);font-size:14px;line-height:1.7;margin-bottom:16px;\">Analytics cards use counts derived from current API payloads.</p>"
  },
  integrations: {
    title: "🔗 Integrations",
    body: "<p style=\"color:var(--muted);font-size:14px;line-height:1.7;margin-bottom:16px;\">Connect external tools to enrich live operational data.</p>"
  }
};

function showFeature(key) {
  const feature = featureDetails[key];
  if (!feature) {
    return;
  }

  const modalTitle = document.getElementById("featureModalTitle");
  const modalBody = document.getElementById("featureModalBody");
  if (modalTitle) {
    modalTitle.textContent = feature.title;
  }
  if (modalBody) {
    modalBody.innerHTML = feature.body;
  }
}

function switchTab(element, targetId) {
  const tabRow = element.closest(".tabs");
  if (!tabRow) {
    return;
  }

  tabRow.querySelectorAll(".tab").forEach((tab) => tab.classList.remove("active"));
  element.classList.add("active");

  const scope = element.closest(".modal-body") || element.closest(".content") || document;
  scope.querySelectorAll(".tab-content").forEach((tabContent) => tabContent.classList.remove("active"));

  const target = document.getElementById(targetId);
  if (target) {
    target.classList.add("active");
  }
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add("open");
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove("open");
  }
}

document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", function (event) {
    if (event.target === this) {
      this.classList.remove("open");
    }
  });
});

function showToast(message) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toastMsg");
  if (!toast || !toastMsg) {
    return;
  }

  toastMsg.textContent = message;
  toast.style.transform = "translateY(0)";
  toast.style.opacity = "1";
  setTimeout(() => {
    toast.style.transform = "translateY(80px)";
    toast.style.opacity = "0";
  }, 3500);
}

function syncUI() {
  renderStats();
  renderLiveSummary();
  renderAnalytics();
  renderMeetingsTable(state.meetings.slice(0, 5), "meetingsTbody");
  renderFullMeetings();
  renderOwners("ownerList");
  renderActionItems("actionItemsList", 4);
  renderActionItems("allActionsList");
  renderSummaries();
  renderOwnerDetail();
  populateOwnerFilter();
  setUserFromSource();
}

async function loadLiveData() {
  try {
    const [packageRes, hotelRes, destinationRes, siteRes] = await Promise.all([
      apiGet(API.packages, { page: 0, size: 48, sort: "featured" }),
      apiGet(API.hotels),
      apiGet(API.destinations),
      apiGet(API.site)
    ]);

    state.packages = Array.isArray(packageRes.items) ? packageRes.items : [];
    state.hotels = Array.isArray(hotelRes.items) ? hotelRes.items : [];
    state.destinations = Array.isArray(destinationRes.items) ? destinationRes.items : [];
    state.site = siteRes || null;
    state.lastUpdated = new Date();

    state.meetings = mapTripsToMeetings(state.packages);
    state.owners = buildOwners(state.meetings);
    state.actions = buildActions(state.meetings);

    syncUI();
  } catch (error) {
    console.error(error);
    showToast(`Live data load failed: ${error.message}`);
  }
}

(function init() {
  const now = new Date();
  const formatted =
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0") +
    "T" +
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0");

  const meetingDate = document.getElementById("meetingDate");
  if (meetingDate) {
    meetingDate.value = formatted;
  }

  const ownerFilter = document.getElementById("actionOwnerFilter");
  if (ownerFilter) {
    ownerFilter.addEventListener("change", () => renderActionItems("allActionsList"));
  }

  syncUI();
  loadLiveData();
})();
