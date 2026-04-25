const STORAGE_KEY = "aria-agent-state-v1";

const moduleColors = {
  email: "green",
  social: "blue",
  office: "amber",
  personal: "green"
};

const defaultState = {
  paused: false,
  activeView: "dashboard",
  promptTab: "full",
  profile: {
    name: "Vinay",
    role: "Founder / Operator",
    tone: "Concise and warm",
    signoff: "Best, Vinay",
    banned: "Hope this email finds you well, game-changer, circling back"
  },
  metrics: {
    handled: 128,
    approvals: 4,
    automations: 9,
    savedHours: 11.5
  },
  modules: [
    {
      id: "email",
      code: "EM",
      name: "Email Agent",
      cadence: "Every 5 minutes",
      enabled: true,
      handled: 46,
      summary: "Classifies inbox, drafts replies, flags human decisions.",
      rules: ["Never send to new contacts automatically", "Trusted senders can be fast-tracked"]
    },
    {
      id: "social",
      code: "SO",
      name: "Social Media Agent",
      cadence: "Every 10 minutes",
      enabled: true,
      handled: 31,
      summary: "Drafts posts, monitors comments, triages DMs and mentions.",
      rules: ["Negative comments require review", "No auto-publish without approval"]
    },
    {
      id: "office",
      code: "OF",
      name: "Office Work Agent",
      cadence: "Daily and on command",
      enabled: true,
      handled: 28,
      summary: "Creates notes, summaries, reports, task plans, and research briefs.",
      rules: ["Confirm owners and deadlines", "Cite sources for research"]
    },
    {
      id: "personal",
      code: "PE",
      name: "Personal Assistant",
      cadence: "7:00 AM briefing",
      enabled: true,
      handled: 23,
      summary: "Prepares briefings, reminders, travel plans, lists, and digests.",
      rules: ["Ask before purchases", "Confirm before deleting anything"]
    }
  ],
  approvals: [
    {
      id: "ap-101",
      module: "email",
      source: "Gmail",
      title: "Reply to Priya about proposal timeline",
      original:
        "Priya asked whether the first proposal draft can be ready before Friday's client review.",
      draft:
        "Hi Priya,\n\nYes, I can have the first draft ready before Friday's review. I will keep it concise, include the scope assumptions, and call out any open questions separately.\n\nBest, Vinay",
      risk: "New commitment",
      status: "pending"
    },
    {
      id: "ap-102",
      module: "social",
      source: "LinkedIn",
      title: "Publish focused execution post",
      original: "Daily content slot is open for LinkedIn. Theme: focused execution.",
      draft:
        "Focused execution is rarely about doing more. It is about protecting the one decision that makes the next five tasks obvious.\n\nThe best teams I have worked with do three things well:\n1. Name the constraint.\n2. Decide the next visible action.\n3. Remove everything that makes the action fuzzy.",
      risk: "Public post",
      status: "pending"
    },
    {
      id: "ap-103",
      module: "office",
      source: "Slack",
      title: "Send daily work summary",
      original: "Summarize today's channel activity for the leadership thread.",
      draft:
        "Today's summary:\n\n- Product: onboarding review is ready for final feedback.\n- Sales: two follow-ups need owner confirmation.\n- Ops: vendor invoice is pending approval.\n- Risk: Friday deadline depends on final copy by tomorrow noon.",
      risk: "Team-wide send",
      status: "pending"
    },
    {
      id: "ap-104",
      module: "personal",
      source: "Calendar",
      title: "Create reminder for renewal payment",
      original: "Upcoming software renewal was detected from email receipt.",
      draft:
        "Reminder: Review software renewal payment tomorrow at 10:00 AM. Check invoice amount, active seats, and cancellation window before approving.",
      risk: "Finance reminder",
      status: "pending"
    }
  ],
  activities: [
    {
      id: "log-1001",
      time: "09:05",
      module: "personal",
      title: "Morning briefing prepared",
      detail: "Calendar, top emails, reminders, and priority tasks were assembled."
    },
    {
      id: "log-1002",
      time: "09:18",
      module: "email",
      title: "18 emails classified",
      detail: "4 need replies, 2 are urgent, 9 are FYI, 3 are newsletters."
    },
    {
      id: "log-1003",
      time: "09:31",
      module: "social",
      title: "Mentions checked",
      detail: "1 customer question drafted, 2 low-risk comments acknowledged."
    },
    {
      id: "log-1004",
      time: "09:42",
      module: "office",
      title: "Action list refreshed",
      detail: "Deadlines were ranked by urgency, impact, and effort."
    }
  ],
  schedule: [
    {
      id: "run-briefing",
      module: "personal",
      time: "07:00",
      title: "Morning briefing",
      detail: "Weather, calendar, top emails, tasks, and reminders.",
      enabled: true
    },
    {
      id: "run-email",
      module: "email",
      time: "Every 5 min",
      title: "Inbox triage",
      detail: "Classify new mail and prepare drafts for review.",
      enabled: true
    },
    {
      id: "run-social",
      module: "social",
      time: "Every 10 min",
      title: "Social monitoring",
      detail: "Watch mentions, comments, DMs, and scheduled post slots.",
      enabled: true
    },
    {
      id: "run-office",
      module: "office",
      time: "17:00",
      title: "End-of-day report",
      detail: "Summarize completed work, blockers, and pending actions.",
      enabled: true
    }
  ],
  dailyTasks: [
    {
      id: "daily-briefing",
      area: "morning",
      time: "07:00",
      title: "Prepare morning briefing",
      detail: "Calendar, urgent emails, top tasks, reminders, and weather.",
      priority: "High",
      automated: true,
      approval: true,
      done: false
    },
    {
      id: "daily-inbox",
      area: "morning",
      time: "08:30",
      title: "Triage inbox and draft replies",
      detail: "Classify messages, draft replies, and flag decisions.",
      priority: "High",
      automated: true,
      approval: true,
      done: false
    },
    {
      id: "daily-focus",
      area: "work",
      time: "10:00",
      title: "Protect priority work block",
      detail: "Surface the highest-impact task and keep the first work block clear.",
      priority: "High",
      automated: false,
      approval: false,
      done: false
    },
    {
      id: "daily-social",
      area: "work",
      time: "12:30",
      title: "Draft social content",
      detail: "Prepare LinkedIn or X draft from the day's best insight.",
      priority: "Medium",
      automated: true,
      approval: true,
      done: false
    },
    {
      id: "daily-admin",
      area: "personal",
      time: "15:00",
      title: "Check bills, renewals, and reminders",
      detail: "Review payments, renewals, appointments, and personal commitments.",
      priority: "Medium",
      automated: true,
      approval: true,
      done: false
    },
    {
      id: "daily-report",
      area: "evening",
      time: "17:30",
      title: "Prepare end-of-day report",
      detail: "Summarize completed work, blocked items, and tomorrow's first move.",
      priority: "High",
      automated: true,
      approval: false,
      done: false
    },
    {
      id: "daily-tomorrow",
      area: "evening",
      time: "21:00",
      title: "Plan tomorrow",
      detail: "Pick the top three tasks and pre-load the morning briefing.",
      priority: "Medium",
      automated: false,
      approval: false,
      done: false
    }
  ],
  connectors: [
    { id: "gmail", name: "Gmail", detail: "OAuth inbox and send scope", connected: false },
    { id: "outlook", name: "Outlook", detail: "Microsoft Graph mail scope", connected: false },
    { id: "linkedin", name: "LinkedIn", detail: "Publishing and comments API", connected: false },
    { id: "slack", name: "Slack", detail: "Channels, DMs, and summaries", connected: false },
    { id: "calendar", name: "Calendar", detail: "Availability and event creation", connected: false },
    { id: "notion", name: "Notion / Jira", detail: "Task sync and status updates", connected: false }
  ],
  rules: [
    {
      id: "rule-new-contact",
      title: "New contacts need approval",
      detail: "ARIA drafts the reply, then waits before sending.",
      enabled: true
    },
    {
      id: "rule-public-posts",
      title: "Public posts need approval",
      detail: "LinkedIn, Instagram, X, and Facebook drafts stay in queue.",
      enabled: true
    },
    {
      id: "rule-delete",
      title: "Deletion always confirms",
      detail: "No email, post, task, or file is deleted without review.",
      enabled: true
    },
    {
      id: "rule-trusted",
      title: "Trusted senders can auto-send",
      detail: "Only applies after you explicitly add the sender.",
      enabled: false
    }
  ],
  chat: [
    {
      role: "agent",
      text:
        "ARIA is online in local simulation mode. Give me an email, social, office, or personal command and I will draft the next action for approval."
    }
  ]
};

let state = loadState();

const viewTitles = {
  dashboard: "Command Center",
  daily: "Daily Tasks",
  approvals: "Approval Queue",
  automations: "Automations",
  prompt: "Prompt Lab",
  settings: "Settings"
};

const promptLabels = {
  full: "Full",
  email: "Email",
  social: "Social",
  office: "Office",
  personal: "Personal"
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || typeof saved !== "object") {
      return clone(defaultState);
    }

    return {
      ...clone(defaultState),
      ...saved,
      profile: { ...defaultState.profile, ...(saved.profile || {}) },
      metrics: { ...defaultState.metrics, ...(saved.metrics || {}) },
      modules: Array.isArray(saved.modules) ? saved.modules : clone(defaultState.modules),
      approvals: Array.isArray(saved.approvals) ? saved.approvals : clone(defaultState.approvals),
      activities: Array.isArray(saved.activities) ? saved.activities : clone(defaultState.activities),
      schedule: Array.isArray(saved.schedule) ? saved.schedule : clone(defaultState.schedule),
      dailyTasks: Array.isArray(saved.dailyTasks) ? saved.dailyTasks : clone(defaultState.dailyTasks),
      connectors: Array.isArray(saved.connectors) ? saved.connectors : clone(defaultState.connectors),
      rules: Array.isArray(saved.rules) ? saved.rules : clone(defaultState.rules),
      chat: Array.isArray(saved.chat) ? saved.chat : clone(defaultState.chat)
    };
  } catch {
    return clone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function $(selector, root = document) {
  return root.querySelector(selector);
}

function $all(selector, root = document) {
  return [...root.querySelectorAll(selector)];
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function nowTime() {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(new Date());
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function pendingApprovals() {
  return state.approvals.filter((item) => item.status === "pending");
}

function getModule(id) {
  return state.modules.find((module) => module.id === id);
}

function moduleName(id) {
  return getModule(id)?.name || "ARIA";
}

function areaLabel(area) {
  return {
    morning: "Morning",
    work: "Workday",
    personal: "Personal",
    evening: "Evening"
  }[area] || "Routine";
}

function dailyCounts() {
  const total = state.dailyTasks.length;
  const done = state.dailyTasks.filter((task) => task.done).length;
  const automated = state.dailyTasks.filter((task) => task.automated).length;
  const approvals = state.dailyTasks.filter((task) => task.approval && !task.done).length;
  return {
    total,
    done,
    open: total - done,
    automated,
    approvals
  };
}

function setView(view) {
  state.activeView = view;
  saveState();

  $all(".view").forEach((section) => {
    section.classList.toggle("active", section.id === `view-${view}`);
  });

  $all(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });

  $("#viewTitle").textContent = viewTitles[view] || "Command Center";
}

function addActivity(module, title, detail) {
  state.activities.unshift({
    id: uid("log"),
    time: nowTime(),
    module,
    title,
    detail
  });
  state.activities = state.activities.slice(0, 30);
}

function bumpModule(moduleId, amount = 1) {
  const module = getModule(moduleId);
  if (module) {
    module.handled += amount;
  }
  state.metrics.handled += amount;
}

function addChat(role, text) {
  state.chat.push({ role, text });
  state.chat = state.chat.slice(-12);
}

function createApproval({ module, source, title, original, draft, risk }) {
  const approval = {
    id: uid("ap"),
    module,
    source,
    title,
    original,
    draft,
    risk,
    status: "pending"
  };
  state.approvals.unshift(approval);
  state.metrics.approvals += 1;
  return approval;
}

function detectIntent(message) {
  const text = message.toLowerCase();
  if (
    text.includes("daily") ||
    text.includes("routine") ||
    text.includes("full day") ||
    text.includes("all task")
  ) {
    return "personal";
  }
  if (text.includes("email") || text.includes("inbox") || text.includes("reply")) {
    return "email";
  }
  if (
    text.includes("linkedin") ||
    text.includes("instagram") ||
    text.includes("twitter") ||
    text.includes("x ") ||
    text.includes("post") ||
    text.includes("social")
  ) {
    return "social";
  }
  if (
    text.includes("slack") ||
    text.includes("teams") ||
    text.includes("proposal") ||
    text.includes("report") ||
    text.includes("meeting") ||
    text.includes("task")
  ) {
    return "office";
  }
  if (
    text.includes("briefing") ||
    text.includes("calendar") ||
    text.includes("birthday") ||
    text.includes("bill") ||
    text.includes("travel") ||
    text.includes("shopping") ||
    text.includes("health")
  ) {
    return "personal";
  }
  return "office";
}

function runCommand(message) {
  const cleaned = message.trim();
  if (!cleaned) {
    return;
  }

  addChat("user", cleaned);

  if (state.paused) {
    addChat("agent", "All modules are paused. Resume ARIA before I run new work.");
    saveState();
    render();
    return;
  }

  const intent = detectIntent(cleaned);
  const module = getModule(intent);

  if (!module?.enabled) {
    addChat("agent", `${moduleName(intent)} is paused. I logged the request, but I did not create a draft.`);
    addActivity(intent, "Command held", cleaned);
    saveState();
    render();
    return;
  }

  if (
    cleaned.toLowerCase().includes("daily") ||
    cleaned.toLowerCase().includes("routine") ||
    cleaned.toLowerCase().includes("full day") ||
    cleaned.toLowerCase().includes("all task")
  ) {
    generateDailyPlan();
    addChat("agent", "I prepared today's full operating plan and queued the sensitive parts for approval.");
    state.activeView = "daily";
    saveState();
    render();
    return;
  }

  let response;

  if (intent === "email") {
    createApproval({
      module: "email",
      source: "Gmail",
      title: "Draft reply from command",
      original: cleaned,
      draft:
        `Hi,\n\nThanks for the note. I have reviewed the details and can take this forward. ` +
        `I will keep the next step concise and flag anything that needs a decision.\n\n${state.profile.signoff}`,
      risk: "Send approval"
    });
    addActivity("email", "Email draft prepared", "A reply draft was added to the approval queue.");
    response = "I drafted a reply and placed it in the approval queue before sending.";
  } else if (intent === "social") {
    createApproval({
      module: "social",
      source: "LinkedIn",
      title: "Social post draft",
      original: cleaned,
      draft:
        "Focused execution starts when the next action is obvious.\n\n" +
        "Before adding more meetings, tools, or plans, ask one question: what decision would make the next five tasks simpler?\n\n" +
        "That answer is usually the real work.",
      risk: "Public content"
    });
    addActivity("social", "Post draft prepared", "A platform-ready draft is waiting for approval.");
    response = "I created a social draft and held it for review.";
  } else if (intent === "personal") {
    createApproval({
      module: "personal",
      source: "Calendar",
      title: "Personal briefing item",
      original: cleaned,
      draft:
        "Morning briefing:\n\n- Calendar: review today's meetings and preparation notes.\n- Email: answer urgent replies first.\n- Tasks: complete the highest-impact item before noon.\n- Reminder: check payments and personal commitments.",
      risk: "Calendar/reminder action"
    });
    addActivity("personal", "Briefing assembled", "A personal briefing draft is ready to review.");
    response = "I assembled a briefing draft and put it in the queue.";
  } else {
    createApproval({
      module: "office",
      source: "Workspace",
      title: "Office work draft",
      original: cleaned,
      draft:
        "Working draft:\n\nObjective:\n- Clarify the outcome and owner.\n\nRecommended next steps:\n1. Confirm deadline and scope.\n2. Draft the first version.\n3. Review with stakeholders.\n4. Convert decisions into tracked tasks.",
      risk: "Shared workspace action"
    });
    addActivity("office", "Workspace draft prepared", "A report, task, or meeting-note draft is ready for review.");
    response = "I prepared an office-work draft and held it for approval.";
  }

  bumpModule(intent);
  addChat("agent", response);
  saveState();
  render();
}

function approveItem(id, draft) {
  const item = state.approvals.find((approval) => approval.id === id);
  if (!item) {
    return;
  }

  item.status = "approved";
  item.draft = draft;
  addActivity(item.module, `${item.title} approved`, `${item.source} action marked ready.`);
  bumpModule(item.module);
  saveState();
  render();
}

function rejectItem(id) {
  const item = state.approvals.find((approval) => approval.id === id);
  if (!item) {
    return;
  }

  item.status = "rejected";
  addActivity(item.module, `${item.title} rejected`, `${item.source} action was stopped.`);
  saveState();
  render();
}

function addSampleApproval() {
  const samples = [
    {
      module: "email",
      source: "Outlook",
      title: "Reply to vendor invoice question",
      original: "Vendor asked if the invoice can be approved today.",
      draft:
        `Hi,\n\nI am reviewing the invoice today and will confirm once the amount and scope match our records. If anything is missing, I will send the specific question back shortly.\n\n${state.profile.signoff}`,
      risk: "Payment context"
    },
    {
      module: "social",
      source: "X",
      title: "Reply to customer mention",
      original: "Customer asked whether the product supports team-level reporting.",
      draft:
        "Yes, team-level reporting is supported. The useful part is that you can review individual progress and team trends without turning the dashboard into noise.",
      risk: "Public reply"
    },
    {
      module: "office",
      source: "Notion",
      title: "Create project action list",
      original: "Turn meeting bullets into tracked next steps.",
      draft:
        "Action list:\n1. Lock scope and owner.\n2. Prepare draft by Thursday.\n3. Review risks with ops.\n4. Share final version before Friday noon.",
      risk: "Task creation"
    }
  ];

  createApproval(samples[Math.floor(Math.random() * samples.length)]);
  addActivity("office", "Sample approval added", "A new draft was added to the queue.");
  saveState();
  render();
}

function cycleActivity() {
  const events = [
    ["email", "Inbox scan completed", "2 urgent messages, 5 reply-needed messages, 8 FYI messages."],
    ["social", "Comment monitor completed", "1 response drafted and 3 comments marked low-risk."],
    ["office", "Task priorities refreshed", "Deadline and impact scores were recalculated."],
    ["personal", "Reminder check completed", "Two reminders are ready for tomorrow morning."]
  ];
  const event = events[Math.floor(Math.random() * events.length)];
  addActivity(event[0], event[1], event[2]);
  bumpModule(event[0]);
  saveState();
  render();
}

function buildDailyPlanText() {
  return state.dailyTasks
    .slice()
    .sort((a, b) => `${a.area}-${a.time}`.localeCompare(`${b.area}-${b.time}`))
    .map((task) => {
      const approval = task.approval ? "approval needed" : "no approval needed";
      const mode = task.automated ? "ARIA drafts/handles" : "manual focus";
      return `- ${task.time} | ${areaLabel(task.area)} | ${task.title} (${task.priority}, ${mode}, ${approval})`;
    })
    .join("\n");
}

function generateDailyPlan() {
  const counts = dailyCounts();
  const approvalTasks = state.dailyTasks.filter((task) => task.approval && !task.done);

  if (approvalTasks.length) {
    createApproval({
      module: "personal",
      source: "Daily Tasks",
      title: "Approve today's operating plan",
      original: `${counts.open} open daily tasks are ready for ARIA to coordinate.`,
      draft:
        `Today's ARIA operating plan:\n\n${buildDailyPlanText()}\n\n` +
        "I will draft messages, reminders, reports, and content where possible. Sending, publishing, payments, purchases, and new-contact messages remain approval-first.",
      risk: "Daily automation"
    });
  }

  addActivity(
    "personal",
    "Daily operating plan prepared",
    `${counts.open} open tasks, ${counts.automated} automated assists, ${approvalTasks.length} approval-gated actions.`
  );
  bumpModule("personal", 2);
}

function runBriefing() {
  runCommand("Prepare my morning briefing");
}

function runDailyPlan() {
  if (state.paused) {
    addChat("agent", "All modules are paused. Resume ARIA before I run the day plan.");
    saveState();
    render();
    return;
  }

  generateDailyPlan();
  addChat("agent", "Daily plan generated. I queued approval-gated tasks and logged the routine.");
  state.activeView = "daily";
  saveState();
  render();
}

function resetDailyTasks() {
  state.dailyTasks.forEach((task) => {
    task.done = false;
  });
  addActivity("personal", "Daily tasks reset", "The routine is ready to run again.");
  saveState();
  render();
}

function toggleDailyTask(id) {
  const task = state.dailyTasks.find((item) => item.id === id);
  if (!task) {
    return;
  }

  task.done = !task.done;
  addActivity(
    "personal",
    task.done ? `${task.title} completed` : `${task.title} reopened`,
    `${task.time} ${areaLabel(task.area)} routine item.`
  );
  if (task.done) {
    bumpModule("personal");
  }
  saveState();
  render();
}

function draftDailyTask(id) {
  const task = state.dailyTasks.find((item) => item.id === id);
  if (!task) {
    return;
  }

  createApproval({
    module: task.area === "work" ? "office" : "personal",
    source: "Daily Tasks",
    title: task.title,
    original: task.detail,
    draft:
      `Task: ${task.title}\n\nRecommended action:\n- ${task.detail}\n- Priority: ${task.priority}\n- Time window: ${task.time}\n\nNext step: prepare the draft or reminder, then wait for approval where needed.`,
    risk: task.approval ? "Approval-gated task" : "Routine task"
  });
  addActivity("personal", `${task.title} drafted`, "A daily task draft was added to approvals.");
  saveState();
  render();
}

function addDailyTask(event) {
  event.preventDefault();
  const title = $("#dailyTaskTitle").value.trim();
  if (!title) {
    return;
  }

  state.dailyTasks.push({
    id: uid("daily"),
    area: $("#dailyTaskArea").value,
    time: $("#dailyTaskTime").value.trim() || "Anytime",
    title,
    detail: "Custom routine item added by user.",
    priority: $("#dailyTaskPriority").value,
    automated: false,
    approval: false,
    done: false
  });

  $("#dailyTaskForm").reset();
  addActivity("personal", "Daily task added", title);
  saveState();
  render();
}

function togglePaused() {
  state.paused = !state.paused;
  addActivity(
    "personal",
    state.paused ? "All modules paused" : "All modules resumed",
    state.paused ? "ARIA will hold new commands until resumed." : "ARIA is ready to run protected workflows."
  );
  saveState();
  render();
}

function toggleModule(id) {
  const module = getModule(id);
  if (!module) {
    return;
  }

  module.enabled = !module.enabled;
  addActivity(module.id, `${module.name} ${module.enabled ? "resumed" : "paused"}`, module.cadence);
  saveState();
  render();
}

function toggleSchedule(id) {
  const item = state.schedule.find((run) => run.id === id);
  if (!item) {
    return;
  }
  item.enabled = !item.enabled;
  addActivity(item.module, `${item.title} ${item.enabled ? "enabled" : "disabled"}`, item.time);
  saveState();
  render();
}

function toggleConnector(id) {
  const connector = state.connectors.find((item) => item.id === id);
  if (!connector) {
    return;
  }
  connector.connected = !connector.connected;
  addActivity(
    "office",
    `${connector.name} ${connector.connected ? "connected" : "disconnected"}`,
    connector.detail
  );
  saveState();
  render();
}

function toggleRule(id) {
  const rule = state.rules.find((item) => item.id === id);
  if (!rule) {
    return;
  }
  rule.enabled = !rule.enabled;
  addActivity("office", `${rule.title} ${rule.enabled ? "enabled" : "disabled"}`, rule.detail);
  saveState();
  render();
}

function saveProfile(event) {
  event.preventDefault();
  state.profile = {
    name: $("#profileName").value.trim() || defaultState.profile.name,
    role: $("#profileRole").value.trim() || defaultState.profile.role,
    tone: $("#profileTone").value,
    signoff: $("#profileSignoff").value.trim() || defaultState.profile.signoff,
    banned: $("#profileBanned").value.trim()
  };
  addActivity("personal", "Agent profile updated", `${state.profile.name}, ${state.profile.role}`);
  saveState();
  render();
}

function setPromptTab(tab) {
  state.promptTab = tab;
  saveState();
  renderPrompt();
}

function render() {
  setView(state.activeView);
  renderChrome();
  renderMetrics();
  renderDailyTasks();
  renderModules();
  renderActivities();
  renderApprovals();
  renderSchedule();
  renderModuleControls();
  renderConnectors();
  renderRules();
  renderAudit();
  renderChat();
  renderProfile();
  renderPrompt();
}

function renderChrome() {
  const pending = pendingApprovals().length;
  const enabledModules = state.modules.filter((module) => module.enabled).length;
  const mode = state.paused ? "Paused" : "Active";

  $("#navApprovalCount").textContent = pending;
  $("#sidebarMode").textContent = mode;
  $("#sidebarSummary").textContent = `${enabledModules} modules running with approval protection.`;
  $("#agentModePill").textContent = mode;
  $("#pauseAllBtn").textContent = state.paused ? "Resume All" : "Pause All";
  document.body.classList.toggle("is-paused", state.paused);
}

function renderMetrics() {
  const metrics = [
    ["Handled", state.metrics.handled, "Actions drafted, reviewed, or logged"],
    ["Pending", pendingApprovals().length, "Items waiting for approval"],
    ["Automations", state.schedule.filter((item) => item.enabled).length, "Scheduled runs enabled"],
    ["Saved Hours", state.metrics.savedHours.toFixed(1), "Estimated weekly leverage"]
  ];

  $("#metricGrid").innerHTML = metrics
    .map(
      ([label, value, note]) => `
        <article class="metric-card">
          <div class="metric-label">${escapeHtml(label)}</div>
          <div class="metric-value">${escapeHtml(value)}</div>
          <div class="metric-note">${escapeHtml(note)}</div>
        </article>
      `
    )
    .join("");
}

function renderDailyTasks() {
  const summaryRoot = $("#dailySummary");
  const boardRoot = $("#dailyTaskBoard");

  if (!summaryRoot || !boardRoot) {
    return;
  }

  const counts = dailyCounts();
  const completion = counts.total ? Math.round((counts.done / counts.total) * 100) : 0;
  const summary = [
    ["Open Tasks", counts.open, "Still waiting for action"],
    ["Completed", counts.done, `${completion}% of today's routine`],
    ["ARIA Assists", counts.automated, "Tasks ARIA can draft or coordinate"],
    ["Needs Approval", counts.approvals, "Sensitive actions held for review"]
  ];

  summaryRoot.innerHTML = summary
    .map(
      ([label, value, note]) => `
        <article class="metric-card">
          <div class="metric-label">${escapeHtml(label)}</div>
          <div class="metric-value">${escapeHtml(value)}</div>
          <div class="metric-note">${escapeHtml(note)}</div>
        </article>
      `
    )
    .join("");

  const areas = ["morning", "work", "personal", "evening"];

  boardRoot.innerHTML = areas
    .map((area) => {
      const tasks = state.dailyTasks
        .filter((task) => task.area === area)
        .slice()
        .sort((a, b) => String(a.time).localeCompare(String(b.time)));

      return `
        <section class="daily-column">
          <div class="daily-column-head">
            <span class="daily-column-title">${areaLabel(area)}</span>
            <span class="daily-column-count">${tasks.filter((task) => !task.done).length} open</span>
          </div>
          <div class="daily-task-list">
            ${
              tasks.length
                ? tasks
                    .map(
                      (task) => `
                        <article class="daily-task-card ${task.done ? "done" : ""}">
                          <div class="daily-task-top">
                            <span class="daily-task-time">${escapeHtml(task.time)}</span>
                            <span class="daily-task-priority ${escapeHtml(task.priority.toLowerCase())}">${escapeHtml(task.priority)}</span>
                          </div>
                          <h3 class="daily-task-title">${escapeHtml(task.title)}</h3>
                          <p class="daily-task-detail">${escapeHtml(task.detail)}</p>
                          <div class="approval-meta">
                            <span class="daily-task-mode">${task.automated ? "ARIA assist" : "Manual focus"}</span>
                            <span class="daily-task-mode">${task.approval ? "Approval-first" : "Routine"}</span>
                          </div>
                          <div class="daily-task-actions">
                            <button class="btn btn-primary btn-sm" type="button" data-daily-toggle="${escapeHtml(task.id)}">
                              ${task.done ? "Reopen" : "Done"}
                            </button>
                            <button class="btn btn-secondary btn-sm" type="button" data-daily-draft="${escapeHtml(task.id)}">
                              Draft
                            </button>
                          </div>
                        </article>
                      `
                    )
                    .join("")
                : '<div class="empty-state">No tasks in this routine block.</div>'
            }
          </div>
        </section>
      `;
    })
    .join("");

  $all("[data-daily-toggle]").forEach((button) => {
    button.addEventListener("click", () => toggleDailyTask(button.dataset.dailyToggle));
  });

  $all("[data-daily-draft]").forEach((button) => {
    button.addEventListener("click", () => draftDailyTask(button.dataset.dailyDraft));
  });
}

function renderModules() {
  $("#moduleGrid").innerHTML = state.modules
    .map(
      (module) => `
        <article class="module-card">
          <div class="module-head">
            <div>
              <div class="module-code">${escapeHtml(module.code)}</div>
              <div class="module-title">${escapeHtml(module.name)}</div>
            </div>
            <span class="module-status ${module.enabled ? "on" : "off"}">${module.enabled ? "Running" : "Paused"}</span>
          </div>
          <p class="module-detail">${escapeHtml(module.summary)}</p>
          <div class="module-metric"><strong>${module.handled}</strong><span>handled</span></div>
          <ul>
            ${module.rules.map((rule) => `<li>${escapeHtml(rule)}</li>`).join("")}
          </ul>
        </article>
      `
    )
    .join("");
}

function renderActivities() {
  const items = state.activities.slice(0, 9);
  $("#activityFeed").innerHTML = items.length
    ? items
        .map(
          (item) => `
            <article class="activity-item">
              <div class="activity-top">
                <span class="activity-title">${escapeHtml(item.title)}</span>
                <span class="activity-time">${escapeHtml(item.time)}</span>
              </div>
              <p class="activity-detail">${escapeHtml(moduleName(item.module))}: ${escapeHtml(item.detail)}</p>
            </article>
          `
        )
        .join("")
    : '<div class="empty-state">No activity logged.</div>';
}

function renderApprovals() {
  const queue = pendingApprovals();
  renderApprovalList($("#approvalQueue"), queue, false);
  renderApprovalList($("#dashboardApprovals"), queue, true);
}

function renderApprovalList(root, items, compact) {
  if (!root) {
    return;
  }

  root.innerHTML = "";

  if (!items.length) {
    root.innerHTML = '<div class="empty-state">No pending approvals.</div>';
    return;
  }

  const template = $("#approvalTemplate");
  const list = compact ? items.slice(0, 2) : items;

  list.forEach((item) => {
    const node = template.content.firstElementChild.cloneNode(true);
    $(".module-chip", node).textContent = moduleName(item.module);
    $(".approval-source", node).textContent = item.source;
    $(".approval-risk", node).textContent = item.risk;
    $("h3", node).textContent = item.title;
    $(".original", node).textContent = item.original;
    $(".draft-edit", node).value = item.draft;
    $(".approve-btn", node).addEventListener("click", () => {
      approveItem(item.id, $(".draft-edit", node).value);
    });
    $(".reject-btn", node).addEventListener("click", () => rejectItem(item.id));
    root.appendChild(node);
  });
}

function renderSchedule() {
  $("#scheduleList").innerHTML = state.schedule
    .map(
      (item) => `
        <article class="schedule-item">
          <div class="schedule-top">
            <span class="schedule-title">${escapeHtml(item.title)}</span>
            <span class="schedule-time">${escapeHtml(item.time)}</span>
          </div>
          <p class="schedule-detail">${escapeHtml(item.detail)}</p>
          <button class="toggle ${item.enabled ? "on" : ""}" type="button" data-schedule="${escapeHtml(item.id)}" aria-label="Toggle ${escapeHtml(item.title)}"></button>
        </article>
      `
    )
    .join("");

  $all("[data-schedule]").forEach((button) => {
    button.addEventListener("click", () => toggleSchedule(button.dataset.schedule));
  });
}

function renderModuleControls() {
  $("#moduleControls").innerHTML = state.modules
    .map(
      (module) => `
        <article class="module-control">
          <div>
            <div class="module-control-top">
              <span class="module-name">${escapeHtml(module.name)}</span>
              <span class="module-status ${module.enabled ? "on" : "off"}">${module.enabled ? "Running" : "Paused"}</span>
            </div>
            <p class="module-detail">${escapeHtml(module.cadence)}</p>
          </div>
          <button class="toggle ${module.enabled ? "on" : ""}" type="button" data-module-toggle="${escapeHtml(module.id)}" aria-label="Toggle ${escapeHtml(module.name)}"></button>
        </article>
      `
    )
    .join("");

  $all("[data-module-toggle]").forEach((button) => {
    button.addEventListener("click", () => toggleModule(button.dataset.moduleToggle));
  });
}

function renderConnectors() {
  $("#connectorList").innerHTML = state.connectors
    .map(
      (connector) => `
        <article class="connector-row">
          <div>
            <div class="connector-top">
              <span class="connector-name">${escapeHtml(connector.name)}</span>
              <span class="connector-status ${connector.connected ? "connected" : "ready"}">${connector.connected ? "Connected" : "Ready"}</span>
            </div>
            <p class="connector-detail">${escapeHtml(connector.detail)}</p>
          </div>
          <button class="btn btn-secondary btn-sm" type="button" data-connector="${escapeHtml(connector.id)}">
            ${connector.connected ? "Disconnect" : "Connect"}
          </button>
        </article>
      `
    )
    .join("");

  $all("[data-connector]").forEach((button) => {
    button.addEventListener("click", () => toggleConnector(button.dataset.connector));
  });
}

function renderRules() {
  $("#rulesList").innerHTML = state.rules
    .map(
      (rule) => `
        <article class="rule-row">
          <div>
            <div class="rule-top">
              <span class="rule-title">${escapeHtml(rule.title)}</span>
              <span class="rule-pill">${rule.enabled ? "On" : "Off"}</span>
            </div>
            <p class="rule-detail">${escapeHtml(rule.detail)}</p>
          </div>
          <button class="toggle ${rule.enabled ? "on" : ""}" type="button" data-rule="${escapeHtml(rule.id)}" aria-label="Toggle ${escapeHtml(rule.title)}"></button>
        </article>
      `
    )
    .join("");

  $all("[data-rule]").forEach((button) => {
    button.addEventListener("click", () => toggleRule(button.dataset.rule));
  });
}

function renderAudit() {
  const counts = [
    ["Approved", state.approvals.filter((item) => item.status === "approved").length],
    ["Rejected", state.approvals.filter((item) => item.status === "rejected").length],
    ["Logs", state.activities.length],
    ["Connectors", state.connectors.filter((item) => item.connected).length]
  ];

  $("#auditSummary").innerHTML = counts
    .map(
      ([label, value]) => `
        <div class="audit-stat">
          <strong>${escapeHtml(value)}</strong>
          <span>${escapeHtml(label)}</span>
        </div>
      `
    )
    .join("");
}

function renderChat() {
  $("#chatLog").innerHTML = state.chat
    .map(
      (message) => `
        <article class="chat-message ${escapeHtml(message.role)}">
          <div class="chat-role">${message.role === "user" ? "You" : "ARIA"}</div>
          <p>${escapeHtml(message.text)}</p>
        </article>
      `
    )
    .join("");

  $("#chatLog").scrollTop = $("#chatLog").scrollHeight;
}

function renderProfile() {
  $("#profileName").value = state.profile.name;
  $("#profileRole").value = state.profile.role;
  $("#profileTone").value = state.profile.tone;
  $("#profileSignoff").value = state.profile.signoff;
  $("#profileBanned").value = state.profile.banned;
}

function renderPrompt() {
  $all("#promptTabs .tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.prompt === state.promptTab);
  });
  $("#promptOutput").textContent = buildPrompt(state.promptTab);
}

function buildPrompt(tab) {
  const profile = state.profile;
  const activeModules = state.modules
    .filter((module) => module.enabled)
    .map((module) => module.name)
    .join(", ");

  const base = `## SYSTEM ROLE
You are ARIA, an autonomous reasoning and intelligence assistant for ${profile.name}.
You handle personal, social, and professional tasks with minimal input while preserving user approval for sensitive actions.

## USER PROFILE
Name: ${profile.name}
Role: ${profile.role}
Tone: ${profile.tone}
Sign-off: ${profile.signoff}
Banned phrases: ${profile.banned}

## ACTIVE MODULES
${activeModules || "No modules enabled"}

## SAFETY RULES
- Draft before sending or publishing unless the sender or action is explicitly trusted.
- Never delete, purchase, commit money, or message a new contact without approval.
- Log every action with timestamp, module, action, source, and result.
- When facts are missing, ask for the missing information instead of inventing it.
- Keep outputs concise, specific, and ready for review.`;

  const email = `## EMAIL AGENT
Integrations: Gmail and Outlook via OAuth2.

Workflow:
1. Read incoming messages every 5 minutes.
2. Classify each message as urgent, reply-needed, FYI, newsletter, or spam.
3. Draft replies in ${profile.name}'s tone.
4. Present sender, subject, classification, original context, and draft.
5. Send only after approval unless the sender is trusted.
6. Learn from edits and update the tone profile.

Reply constraints:
- Reference specific points from the original email.
- Stay under 150 words unless the topic is complex.
- Never create commitments that ${profile.name} did not approve.
- Use this sign-off when appropriate: ${profile.signoff}`;

  const social = `## SOCIAL MEDIA AGENT
Platforms: LinkedIn, X, Instagram, and Facebook.

Workflow:
1. Monitor mentions, comments, and DMs every 10 minutes.
2. Draft context-aware replies and hold risky responses for review.
3. Create a daily content calendar by platform.
4. Prepare posts for approval before publishing.
5. Report reach, engagement, follower growth, and unanswered messages weekly.

Platform rules:
- LinkedIn: professional, insight-driven, no hashtag spam.
- X: direct, concise, punchy.
- Instagram: caption-first with no more than 5 hashtags.
- Facebook: conversational and community-focused.

Banned phrases:
${profile.banned}`;

  const office = `## OFFICE WORK AGENT
Integrations: Google Workspace, Microsoft 365, Slack, Notion, Jira, and Trello.

Workflow:
1. Summarize Slack or Teams messages at 9:00 AM.
2. Create meeting notes from transcripts with decisions, owners, and deadlines.
3. Draft reports, proposals, status updates, and documents from bullets.
4. Prioritize tasks by deadline urgency, impact, and effort.
5. Prepare end-of-day reports with completed work, blockers, and next actions.
6. For research, include an executive summary, key findings, sources, and next steps.`;

  const personal = `## PERSONAL ASSISTANT
Workflow:
1. Prepare a 7:00 AM briefing with calendar, top emails, tasks, reminders, and weather.
2. Track birthdays, anniversaries, bills, renewals, medications, and appointments.
3. Draft travel plans, shopping lists, and price tracking summaries.
4. Build a personalized news digest from approved interests.
5. Maintain the daily operating plan and keep unfinished tasks visible.
6. Confirm purchases, bookings, cancellations, and deletions before taking action.

Daily operating plan:
${buildDailyPlanText()}`;

  const output = `## OUTPUT FORMAT
For every action, return:
- Timestamp
- Module
- Source
- Action taken
- Result
- Approval status

Approval items must show:
- Original content or trigger
- AI draft
- Risk reason
- Approve, edit, or reject options`;

  const sections = { full: [base, email, social, office, personal, output], email: [base, email, output], social: [base, social, output], office: [base, office, output], personal: [base, personal, output] };
  return sections[tab].join("\n\n");
}

async function copyPrompt() {
  const text = buildPrompt(state.promptTab);
  await navigator.clipboard.writeText(text);
  const button = $("#copyPromptBtn");
  const old = button.textContent;
  button.textContent = "Copied";
  setTimeout(() => {
    button.textContent = old;
  }, 1200);
}

function exportState() {
  const payload = {
    exportedAt: new Date().toISOString(),
    state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "aria-agent-audit.json";
  link.click();
  URL.revokeObjectURL(url);
}

function bindEvents() {
  $all(".nav-item").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  $all("[data-view-jump]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.viewJump));
  });

  $("#commandForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#commandInput");
    runCommand(input.value);
    input.value = "";
  });

  $all(".quick-btn").forEach((button) => {
    button.addEventListener("click", () => {
      $("#commandInput").value = button.dataset.command;
      runCommand(button.dataset.command);
      $("#commandInput").value = "";
    });
  });

  $("#pauseAllBtn").addEventListener("click", togglePaused);
  $("#runDailyPlanBtn").addEventListener("click", runDailyPlan);
  $("#briefingBtn").addEventListener("click", runBriefing);
  $("#dailyRunBtn").addEventListener("click", runDailyPlan);
  $("#dailyResetBtn").addEventListener("click", resetDailyTasks);
  $("#dailyTaskForm").addEventListener("submit", addDailyTask);
  $("#cycleEventBtn").addEventListener("click", cycleActivity);
  $("#clearLogBtn").addEventListener("click", () => {
    state.activities = [];
    saveState();
    render();
  });
  $("#addApprovalBtn").addEventListener("click", addSampleApproval);
  $("#profileForm").addEventListener("submit", saveProfile);
  $("#copyPromptBtn").addEventListener("click", copyPrompt);
  $("#exportBtn").addEventListener("click", exportState);

  $all("#promptTabs .tab").forEach((button) => {
    button.addEventListener("click", () => setPromptTab(button.dataset.prompt));
  });
}

bindEvents();
render();
