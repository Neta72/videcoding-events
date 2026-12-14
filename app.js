const STATUS = ["לביצוע", "בתהליך", "ממתין לאישור מנהל", "הוחזר לתיקון", "הושלם ואושר"];
const STATUS_CLASS = ["status-todo", "status-progress", "status-pending", "status-revision", "status-done"];
const PRIORITIES = ["רגיל", "בינוני", "דחוף"];
const VENDOR_RATINGS = ["מומלץ מאוד", "רגיל", "לא להזמין שוב"];
const DEFAULT_CATEGORIES = [
  { id: "cat-content", name: "תוכן והזמנות מרצים/ספקים", default_days_before: 21, color: "#b87529" },
  { id: "cat-marketing", name: "שיווק ופרסום", default_days_before: 14, color: "#b24c82" },
  { id: "cat-security", name: "ביטחון ובטיחות", default_days_before: 10, color: "#3474bd" },
  { id: "cat-logistics", name: "אחזקה ולוגיסטיקה", default_days_before: 7, color: "#28856c" },
  { id: "cat-procurement", name: "רכש והזמנות ציוד/כיבוד", default_days_before: 4, color: "#625bc9" },
  { id: "cat-final", name: "תדריכים וסגירות אחרונות", default_days_before: 1, color: "#687487" }
];
const esc = (value = "") => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const uid = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const dateOnly = value => value ? String(value).slice(0, 10) : "";
const localDate = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const addDays = (date, count) => { const result = new Date(`${dateOnly(date)}T12:00:00`); result.setDate(result.getDate() - Number(count || 0)); return localDate(result); };
const fmtDate = value => value ? new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${dateOnly(value)}T12:00:00`)) : "—";
const people = [
  { id: "demo-user", full_name: "דנה לוי", role: "user", email: "dana@example.com" },
  { id: "demo-user2", full_name: "איתי כהן", role: "user", email: "itai@example.com" },
  { id: "demo-manager", full_name: "נועה רוזן", role: "manager", email: "noa@example.com" }
];
const templateTasks = [
  ["תיאום מרצים וסגירת תוכן", 0, "רגיל"], ["הכנת חומרי פרסום", 1, "בינוני"],
  ["אישור ביטחון ותיאום קב״ט", 2, "דחוף"], ["תיאום הקמה, ציוד וניקיון", 3, "רגיל"],
  ["הזמנת ציוד וכיבוד", 4, "בינוני"], ["תדריך צוות וסגירות אחרונות", 5, "דחוף"]
];
function seedData() {
  const date = new Date(); date.setDate(date.getDate() + 28);
  const eventDate = localDate(date), eventId = "event-summit";
  const deadlines = [0, 1, 2, 3, 4, 5].map(i => addDays(eventDate, DEFAULT_CATEGORIES[i].default_days_before));
  const vendors = [
    { id: "vendor-lecturer", name: "סטודיו במה", category_id: DEFAULT_CATEGORIES[0].id, contact_person: "מיכל", phone: "03-5550123", email: "hello@stage.example", rating: "מומלץ מאוד", manager_notes: "מענה מהיר ואיכות הפקה מצוינת.", is_approved_supplier: true, created_by: "demo-manager" },
    { id: "vendor-marketing", name: "דפוס צבעוני", category_id: DEFAULT_CATEGORIES[1].id, contact_person: "אורי", phone: "050-5550144", email: "print@example.com", rating: "רגיל", manager_notes: "", is_approved_supplier: true, created_by: "demo-manager" },
    { id: "vendor-security", name: "מגן אבטחה", category_id: DEFAULT_CATEGORIES[2].id, contact_person: "רונית", phone: "052-5550166", email: "security@example.com", rating: "מומלץ מאוד", manager_notes: "לתאם לפחות שבועיים מראש.", is_approved_supplier: true, created_by: "demo-manager" },
    { id: "vendor-logistics", name: "לוגיסטיקה פלוס", category_id: DEFAULT_CATEGORIES[3].id, contact_person: "יוסי", phone: "054-5550188", email: "ops@example.com", rating: "רגיל", manager_notes: "", is_approved_supplier: false, created_by: "demo-manager" }
  ];
  const pastEvent = {
    id: "event-community-day-2026", name: "יום הוקרה וגיבוש קהילתי 2026", event_date: "2026-10-15T17:00:00",
    location: "אמפי פארק המושבה", expected_participants: 350, event_manager_id: "demo-manager",
    event_lead_id: "demo-user", created_by: "demo-manager", general_notes: "",
    general_lessons: "האירוע עבר בהצלחה רבה וקיבל פידבקים מצוינים מהמשתתפים. עם זאת, בשנה הבאה חובה להקדים את אישורי הביטחון וההצללה בשבוע נוסף בגלל עומס ספקים בעונה זו, ולהוסיף עמדת רישום וקבלת פנים נוספת בכניסה כדי למנוע תור ב-20 הדקות הראשונות.",
    status: "הסתיים"
  };
  const pastTaskSeed = [
    ["task-community-catering", "הזמנת קייטרינג וכיבוד קל", 4, "הספק עמד בזמנים והאוכל היה טרי וטעים, אבל כמות השתייה הקרה הספיקה בקושי – להזמין 20% יותר בקבוקי מים ושתייה קלה בפעם הבאה.", ""],
    ["task-community-security", "תיאום אבטחה ואישור קב\"ט", 2, "התהליך מול הקב\"ט לקח יותר זמן מהצפוי בגלל דרישה לתוכנית פינוי מעודכנת. מומלץ להתחיל את התיאום 14 יום לפני האירוע במקום 10.", vendors[2].id],
    ["task-community-stage", "הגברה, תאורה והקמת במה", 3, "צוות ההגברה היה מקצועי מאוד ופתר בעיית חשמל במקום תוך דקות – מומלץ לשריין אותם ראשונים גם לאירוע הבא.", vendors[3].id],
    ["task-community-show", "מופע מרכזי והנחיית האירוע", 0, "המנחה החזיק את הקהל בצורה מדהימה וידע לאלתר כשהלו\"ז התעכב ב-10 דקות. לסמן אותו כמומלץ מאוד במאגר הספקים.", vendors[0].id],
    ["task-community-marketing", "פרסום והרשמה דיגיגיטלית", 1, "שליחת תזכורת ב-SMS בבוקר האירוע העלתה משמעותית את אחוזי ההגעה בפועל.", vendors[1].id]
  ];
  const pastTasks = pastTaskSeed.map(([id, title, categoryIndex, lessons, vendorId]) => ({
    id, event_id: pastEvent.id, title, description: "", notes: "", lessons,
    category_id: DEFAULT_CATEGORIES[categoryIndex].id, assignee_id: "demo-user", vendor_id: vendorId || null,
    priority: "רגיל", days_before_event: DEFAULT_CATEGORIES[categoryIndex].default_days_before,
    due_date: addDays(pastEvent.event_date, DEFAULT_CATEGORIES[categoryIndex].default_days_before),
    due_date_override: false, status: STATUS[4], manager_feedback: "", attachments: [], feedback_history: []
  }));
  return {
    categories: structuredClone(DEFAULT_CATEGORIES),
    vendors,
    events: [{ id: eventId, name: "כנס חדשנות וקהילה 2026", event_date: `${eventDate}T09:00:00`, location: "מרכז הכנסים, תל אביב", expected_participants: 240, event_manager_id: "demo-manager", event_lead_id: "demo-user", created_by: "demo-manager", general_notes: "אירוע שנתי לצוותים ולשותפים.", general_lessons: "", status: "פעיל" }, pastEvent],
    tasks: [
      { id: "task-1", event_id: eventId, title: templateTasks[0][0], description: "קבלת אישור סופי מהמרצים ועדכון סדר היום.", category_id: DEFAULT_CATEGORIES[0].id, assignee_id: "demo-user", vendor_id: vendors[0].id, priority: "רגיל", days_before_event: 21, due_date: deadlines[0], due_date_override: false, status: STATUS[1], manager_feedback: "", attachments: [], feedback_history: [] },
      { id: "task-2", event_id: eventId, title: templateTasks[1][0], description: "עיצוב ושליחת הזמנות למשתתפים.", category_id: DEFAULT_CATEGORIES[1].id, assignee_id: "demo-user2", vendor_id: vendors[1].id, priority: "בינוני", days_before_event: 14, due_date: deadlines[1], due_date_override: false, status: STATUS[2], manager_feedback: "", attachments: [], feedback_history: [] },
      { id: "task-3", event_id: eventId, title: templateTasks[2][0], description: "לתאם אבטחה, אישורי משטרה ובדיקת בטיחות.", category_id: DEFAULT_CATEGORIES[2].id, assignee_id: "demo-user", vendor_id: vendors[2].id, priority: "דחוף", days_before_event: 10, due_date: deadlines[2], due_date_override: false, status: STATUS[0], manager_feedback: "", attachments: [], feedback_history: [] },
      { id: "task-4", event_id: eventId, title: templateTasks[3][0], description: "לוודא ציוד, חשמל ותוכנית הקמה.", category_id: DEFAULT_CATEGORIES[3].id, assignee_id: "demo-user2", vendor_id: vendors[3].id, priority: "רגיל", days_before_event: 7, due_date: deadlines[3], due_date_override: false, status: STATUS[4], manager_feedback: "", attachments: [], feedback_history: [] },
      { id: "task-5", event_id: eventId, title: templateTasks[4][0], description: "רשימת ציוד וכיבוד לפי כמות משתתפים.", category_id: DEFAULT_CATEGORIES[4].id, assignee_id: "demo-user", priority: "בינוני", days_before_event: 4, due_date: deadlines[4], due_date_override: false, status: STATUS[0], manager_feedback: "", attachments: [], feedback_history: [] },
      { id: "task-6", event_id: eventId, title: templateTasks[5][0], description: "תדריך מסכם עם כלל צוותי ההפקה.", category_id: DEFAULT_CATEGORIES[5].id, assignee_id: "demo-user2", priority: "דחוף", days_before_event: 1, due_date: deadlines[5], due_date_override: false, status: STATUS[3], manager_feedback: "נא לצרף רשימת משתתפים מעודכנת.", attachments: [], feedback_history: [{ text: "נא לצרף רשימת משתתפים מעודכנת.", created_at: new Date().toISOString(), author: "נועה רוזן" }] },
      ...pastTasks
    ]
  };
}
const DB_KEY = "event-planner-demo-v1";
let state = { backend: null, demo: false, setupRequired: false, user: null, categories: [], events: [], tasks: [], vendors: [], profiles: people, selectedEventId: "", filters: { query: "", category: "all", status: "all", priority: "all", lead: "all" }, vendorFilters: { query: "", category: "all", rating: "all" }, drawerTaskId: null, notice: "", page: "dashboard", taskDraft: null, dashboardView: "cards", timelineYear: new Date().getFullYear() };
let supabase;
let refreshTimer;

function toast(message) {
  const root = document.querySelector("#toast-root"); if (!root) return;
  const item = document.createElement("div"); item.className = "toast"; item.textContent = message; root.append(item);
  setTimeout(() => item.remove(), 3200);
}
function saveDemo() { localStorage.setItem(DB_KEY, JSON.stringify({ categories: state.categories, events: state.events, tasks: state.tasks, vendors: state.vendors })); }
function loadDemo() {
  try {
    const saved = JSON.parse(localStorage.getItem(DB_KEY) || "null");
    const fallback = seedData();
    if (!saved || !Array.isArray(saved.events)) return fallback;
    const defaultLeadId = people.find(person => person.role !== "manager")?.id;
    saved.events = saved.events.map(event => ({ ...event, event_lead_id: event.event_lead_id || defaultLeadId }));
    saved.tasks = (saved.tasks || []).map(task => ({ ...task, notes: task.notes || "" }));
    saved.vendors = [...(saved.vendors || []), ...fallback.vendors.filter(vendor => !(saved.vendors || []).some(item => item.id === vendor.id))];
    saved.tasks = saved.tasks.map(task => ({ ...task, vendor_id: task.vendor_id || "" }));
    const seedEvent = fallback.events.find(event => event.id === "event-community-day-2026");
    if (!saved.events.some(event => event.id === seedEvent.id)) saved.events.push(seedEvent);
    const seededTaskIds = new Set(saved.tasks.map(task => task.id));
    saved.tasks.push(...fallback.tasks.filter(task => task.event_id === seedEvent.id && !seededTaskIds.has(task.id)));
    return saved;
  } catch (error) {
    console.error("Could not read local demo data", error);
    return seedData();
  }
}
function eventLeadName(event) { return state.profiles.find(p => p.id === (event?.event_lead_id || event?.event_manager_id))?.full_name || "לא הוגדר"; }
function isPastEvent(event) { return event.status !== "פעיל" || new Date(event.event_date) < new Date(`${localDate(new Date())}T00:00:00`); }
function personName(id) { return state.profiles.find(p => p.id === id)?.full_name || "לא הוקצה"; }
function isManager() { return state.user?.role === "manager"; }
function currentEvent() { return state.events.find(event => event.id === state.selectedEventId) || state.events[0]; }
function categoryName(id) { return state.categories.find(category => category.id === id)?.name || "ללא קטגוריה"; }
function vendorById(id) { return state.vendors.find(vendor => vendor.id === id); }
function statusBadge(status) { const i = STATUS.indexOf(status); return `<span class="badge ${STATUS_CLASS[i] || "status-todo"}">${esc(status)}</span>`; }
function dueLabel(date) {
  const due = new Date(`${dateOnly(date)}T00:00:00`), today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((due - today) / 86400000);
  if (days < 0) return { text: `באיחור ${Math.abs(days)} ימים`, cls: "late" };
  if (days === 0) return { text: "היום", cls: "soon" };
  if (days <= 2) return { text: `בעוד ${days} ימים`, cls: "soon" };
  return { text: `בעוד ${days} ימים`, cls: "" };
}
function visibleTasks() {
  const event = currentEvent(); if (!event) return [];
  return state.tasks.filter(task => {
    if (task.event_id !== event.id) return false;
    const f = state.filters;
    if (f.query && !`${task.title} ${task.description || ""} ${task.notes || ""}`.toLowerCase().includes(f.query.toLowerCase())) return false;
    if (f.category !== "all" && task.category_id !== f.category) return false;
    if (f.status !== "all" && task.status !== f.status) return false;
    if (f.priority !== "all" && task.priority !== f.priority) return false;
    return true;
  });
}
function progress(event) {
  const tasks = state.tasks.filter(task => task.event_id === event?.id);
  return tasks.length ? Math.round(tasks.filter(task => task.status === STATUS[4]).length / tasks.length * 100) : 0;
}
function eventRisk(event) {
  if (event.status !== "פעיל") return { atRisk: false, urgent: 0, overdue: 0 };
  const eventDay = new Date(`${dateOnly(event.event_date)}T00:00:00`);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const daysUntil = Math.round((eventDay - today) / 86400000);
  if (daysUntil < 0 || daysUntil > 14) return { atRisk: false, urgent: 0, overdue: 0 };
  const openTasks = state.tasks.filter(task => task.event_id === event.id && task.status !== STATUS[4]);
  const urgent = openTasks.filter(task => task.priority === "דחוף").length;
  const todayText = localDate(today);
  const overdue = openTasks.filter(task => task.due_date && dateOnly(task.due_date) < todayText).length;
  return { atRisk: urgent > 0 || overdue > 0, urgent, overdue };
}
function eventWeekKey(event) {
  const date = new Date(`${dateOnly(event.event_date)}T12:00:00`);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return localDate(date);
}
function timelineMarkup(year, events) {
  const yearEvents = events.filter(event => Number(dateOnly(event.event_date).slice(0, 4)) === year);
  const weekCounts = new Map(), busyLeads = new Set();
  for (const event of events) {
    const week = eventWeekKey(event);
    weekCounts.set(week, (weekCounts.get(week) || 0) + 1);
  }
  for (let i = 0; i < events.length; i++) {
    for (let j = i + 1; j < events.length; j++) {
      const first = events[i], second = events[j];
      if (!first.event_lead_id || first.event_lead_id !== second.event_lead_id) continue;
      const distance = Math.abs(new Date(`${dateOnly(first.event_date)}T12:00:00`) - new Date(`${dateOnly(second.event_date)}T12:00:00`)) / 86400000;
      if (distance <= 14) { busyLeads.add(first.id); busyLeads.add(second.id); }
    }
  }
  const months = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const items = yearEvents.filter(event => Number(dateOnly(event.event_date).slice(5, 7)) === month)
      .sort((a, b) => dateOnly(a.event_date).localeCompare(dateOnly(b.event_date)));
    const crowded = items.length > 1;
    const eventItems = items.map(event => {
      const weekCount = weekCounts.get(eventWeekKey(event)) || 0;
      const risk = eventRisk(event);
      const badges = [
        weekCount > 1 ? `<span class="timeline-flag conflict-flag">עוד ${weekCount - 1} באותו שבוע</span>` : "",
        busyLeads.has(event.id) ? `<span class="timeline-flag lead-flag">עומס למוביל/ה סמוך</span>` : "",
        risk.atRisk ? `<span class="timeline-flag risk-flag">⚠ בסיכון${risk.urgent ? ` · ${risk.urgent} דחופות` : ""}${risk.overdue ? ` · ${risk.overdue} באיחור` : ""}</span>` : ""
      ].filter(Boolean).join("");
      return `<button type="button" class="timeline-event ${weekCount > 1 ? "week-conflict" : ""} ${busyLeads.has(event.id) ? "lead-overload" : ""} ${risk.atRisk ? "at-risk" : ""}" data-event-open="${esc(event.id)}">
        <span class="timeline-event-date">${fmtDate(event.event_date)}</span><strong>${esc(event.name)}</strong>
        <span class="timeline-event-lead">מוביל/ה: ${esc(eventLeadName(event))}</span>
        <span class="timeline-progress"><span class="progress-track"><span class="progress-fill" style="width:${progress(event)}%"></span></span><b>${progress(event)}%</b></span>
        ${badges ? `<span class="timeline-flags">${badges}</span>` : ""}
      </button>`;
    }).join("");
    return `<section class="timeline-month ${crowded ? "month-conflict" : ""}" aria-label="${new Intl.DateTimeFormat("he-IL", { month: "long" }).format(new Date(year, index, 1))}">
      <header><h3>${new Intl.DateTimeFormat("he-IL", { month: "long" }).format(new Date(year, index, 1))}</h3>${crowded ? `<span class="badge month-load">עומס · ${items.length} אירועים</span>` : `<span class="month-count">${items.length} אירועים</span>`}</header>
      <div class="timeline-month-events">${eventItems || `<div class="timeline-empty">אין אירועים</div>`}</div>
    </section>`;
  }).join("");
  return `<div class="timeline-grid">${months}</div>`;
}
function renderLogin(error = "") {
  document.querySelector("#app").innerHTML = `<main class="login-screen"><section class="login-card">
    <div class="brand"><span class="brand-mark">✦</span><span>תכנון אירועים</span></div>
    <h1>טוב לראות אותך שוב</h1><p>${state.demo ? "התחברות למרחב ניהול ההפקה" : "התחברו כדי להמשיך למרחב הצוותי"}</p>
    ${error ? `<div class="notice">${esc(error)}</div>` : ""}
    ${state.demo ? `<div class="field"><label for="demo-role">כניסה לסביבת הדגמה</label><select class="control" id="demo-role"><option value="user">עובדת — דנה לוי</option><option value="manager">מנהלת — נועה רוזן</option><option value="other">עובד — איתי כהן</option></select></div><button class="button primary" id="demo-login">כניסה למערכת</button><div class="footer-note">הנתונים נשמרים בדפדפן זה בלבד. לחיבור צוותי הגדירו פרטי Supabase בקובץ config.js.</div>` :
    `<form id="login-form"><div class="field"><label for="email">כתובת אימייל</label><input class="control" id="email" type="email" autocomplete="username" required /></div><div class="field"><label for="password">סיסמה</label><input class="control" id="password" type="password" autocomplete="current-password" required /></div><button class="button primary" type="submit">התחברות</button></form><div class="footer-note">משתמשים חדשים יש להזמין דרך Supabase Auth.</div>`}
  </section></main>`;
  document.querySelector("#demo-login")?.addEventListener("click", () => {
    const role = document.querySelector("#demo-role").value;
    state.user = role === "manager" ? people[2] : role === "other" ? people[1] : people[0];
    state.setupRequired = false; state.page = "dashboard";
    const demo = loadDemo(); state.categories = demo.categories || structuredClone(DEFAULT_CATEGORIES); state.events = demo.events; state.tasks = demo.tasks; state.vendors = demo.vendors || [];
    state.selectedEventId = state.events[0]?.id || "";
    render();
  });
  document.querySelector("#login-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const button = event.currentTarget.querySelector("button"); button.disabled = true; button.textContent = "מתחברים…";
    const { error: authError } = await supabase.auth.signInWithPassword({ email: document.querySelector("#email").value, password: document.querySelector("#password").value });
    if (authError) renderLogin(authError.message);
  });
}
function renderSetup() {
  document.querySelector("#app").innerHTML = `<main class="login-screen"><section class="login-card">
    <div class="brand"><span class="brand-mark">✦</span><span>תכנון אירועים</span></div>
    <h1>חיבור סביבת הצוות</h1>
    <p>כדי לשתף אירועים, משימות וקבצים בין חברי הצוות, יש להגדיר פרטי Supabase בקובץ <code>config.js</code>.</p>
    ${state.notice ? `<div class="notice">${esc(state.notice)}</div>` : ""}
    <div class="notice">הנתונים לא יישמרו מקומית כברירת מחדל. ניתן להיכנס להדגמה מקומית, שאינה משותפת לצוות.</div>
    <div class="field"><label for="demo-role">סביבת הדגמה מקומית (אופציונלי)</label><select class="control" id="demo-role"><option value="user">עובדת — דנה לוי</option><option value="manager">מנהלת — נועה רוזן</option><option value="other">עובד — איתי כהן</option></select></div>
    <button class="button primary" id="demo-login">כניסה להדגמה מקומית</button>
  </section></main>`;
  document.querySelector("#demo-login").addEventListener("click", () => {
    const role = document.querySelector("#demo-role").value;
    state.user = role === "manager" ? people[2] : role === "other" ? people[1] : people[0];
    state.demo = true; state.setupRequired = false; state.page = "dashboard";
    const demo = loadDemo(); state.categories = demo.categories || structuredClone(DEFAULT_CATEGORIES); state.events = demo.events; state.tasks = demo.tasks; state.vendors = demo.vendors || [];
    state.selectedEventId = state.events[0]?.id || "";
    render();
  });
}
function render() {
  if (!state.user) { state.setupRequired ? renderSetup() : renderLogin(); return; }
  if (state.page === "vendors") { renderVendorsDirectory(); return; }
  if (state.page === "dashboard") { renderEventsDashboard(); return; }
  const event = currentEvent();
  if (!event) {
    state.page = "dashboard";
    renderEventsDashboard();
    return;
  }
  const tasks = visibleTasks();
  const allEventTasks = state.tasks.filter(task => task.event_id === event.id);
  const waiting = allEventTasks.filter(task => task.status === STATUS[2]).length;
  const late = allEventTasks.filter(task => dueLabel(task.due_date).cls === "late" && task.status !== STATUS[4]).length;
  const soon = allEventTasks.filter(task => dueLabel(task.due_date).cls === "soon" && task.status !== STATUS[4]).length;
  document.querySelector("#app").innerHTML = `${state.demo ? `<div class="demo-banner">מצב הדגמה מקומי — הנתונים אינם משותפים. הגדירו Supabase בקובץ config.js לעבודה צוותית בזמן אמת.</div>` : ""}
  <div class="app-shell"><header class="topbar"><div class="brand"><span class="brand-mark">✦</span><span>תכנון אירועים</span></div><nav class="main-nav"><button class="nav-button" id="nav-events">כל האירועים</button><button class="nav-button" id="nav-vendors">מאגר ספקים ואנשי קשר</button></nav>
    <div class="top-actions">${isManager() ? `<button class="button" id="categories-open">⚙ הגדרות קטגוריות</button>` : ""}
      <div class="user-box"><span class="avatar">${esc(state.user.full_name?.slice(0, 1) || "מ")}</span><span>${esc(state.user.full_name || state.user.email)}<br><small>${isManager() ? "מנהלת" : "צוות הפקה"}</small></span></div>
      <button class="button icon" id="logout" title="יציאה">↪</button>
    </div>
  </header><main class="page event-page">
    <div class="welcome"><div><button class="button small" id="back-events">← חזרה לכל האירועים</button><h1 style="margin-top:10px">לוח הפקה</h1><div class="subheading">כל המשימות והעדכונים במקום אחד</div></div><div class="button-row"><div class="export-menu"><button class="button" id="export-menu-toggle">⇩ ייצוא תיק הפקה</button><div class="export-options hidden" id="export-options"><button type="button" data-export="pdf">ייצוא ל-PDF / הדפסה</button><button type="button" data-export="xlsx">ייצוא ל-Excel (.xlsx)</button></div></div>${isManager() ? `<button class="button" id="clone-event">⧉ שכפול אירוע</button><button class="button primary" id="new-event">＋ יצירת אירוע</button>` : ""}</div></div>
    <section class="event-card"><div class="event-head"><div><div class="event-title-row"><span class="event-title">${esc(event.name)}</span><select class="event-switch" id="event-select">${state.events.map(e => `<option value="${esc(e.id)}" ${e.id === event.id ? "selected" : ""}>${esc(e.name)}</option>`).join("")}</select>${isManager() ? `<button class="button small" id="edit-event">עריכת פרטים</button>` : ""}</div>
      <div class="event-meta"><span class="meta-item"><span class="meta-icon">▦</span>${fmtDate(event.event_date)}</span><span class="meta-item"><span class="meta-icon">⌖</span>${esc(event.location || "מיקום לא הוגדר")}</span><span class="meta-item"><span class="meta-icon">♙</span>${Number(event.expected_participants || 0).toLocaleString("he-IL")} משתתפים</span><span class="meta-item"><span class="meta-icon">♧</span>מוביל/ת האירוע: ${esc(eventLeadName(event))}</span></div></div>
      <div class="progress-wrap"><div class="progress-copy"><strong>${progress(event)}%</strong>התקדמות האירוע</div><div class="progress-track"><div class="progress-fill" style="width:${progress(event)}%"></div></div></div></div></section>
    <section class="lessons-card ${isPastEvent(event) ? "past-event-lessons" : ""}"><div class="lessons-heading"><div><h2>מסקנות ולקחים כלליים מהאירוע</h2><p>${isPastEvent(event) ? "לקחים שנשמרו מהאירוע שהסתיים" : "תיעוד המלצות לשימור ידע ארגוני"}</p></div><span class="badge ${isPastEvent(event) ? "status-pending" : "status-progress"}">${isPastEvent(event) ? "היסטוריה" : "לקחים"}</span></div>
      ${isManager() ? `<textarea class="control lessons-textarea" id="event-lessons" placeholder="מה עבד היטב? מה כדאי לשנות בפעם הבאה?">${esc(event.general_lessons || "")}</textarea><div class="lessons-actions"><button class="button primary small" id="save-event-lessons">שמירת מסקנות</button>${event.general_lessons ? `<button class="button small danger" id="delete-event-lessons">מחיקת מסקנות</button>` : ""}</div>` : event.general_lessons ? `<div class="lessons-reading">${esc(event.general_lessons).replace(/\n/g, "<br>")}</div>` : `<div class="lessons-empty">עדיין לא הוזנו מסקנות כלליות לאירוע הזה.</div>`}
    </section>
    <section class="stats"><div class="stat-card"><span class="stat-icon">☷</span><div><div class="stat-label">סך כל המשימות</div><div class="stat-value">${allEventTasks.length}</div></div></div><div class="stat-card"><span class="stat-icon green">✓</span><div><div class="stat-label">הושלמו ואושרו</div><div class="stat-value">${allEventTasks.filter(t => t.status === STATUS[4]).length}</div></div></div><div class="stat-card"><span class="stat-icon orange">◷</span><div><div class="stat-label">ממתינות לאישור</div><div class="stat-value">${waiting}</div></div></div><div class="stat-card"><span class="stat-icon red">!</span><div><div class="stat-label">באיחור</div><div class="stat-value">${late}</div></div></div></section>
    <div class="section-head"><div class="section-title">משימות האירוע <small>${tasks.length} משימות מוצגות</small></div>${isManager() || event.event_lead_id === state.user.id ? `<button class="button primary" id="new-task">＋ הוספת משימה</button>` : ""}</div>
    <div class="toolbar"><div class="search"><span class="search-icon">⌕</span><input class="control" id="search" placeholder="חיפוש משימה…" value="${esc(state.filters.query)}" /></div>
      <select class="control" id="filter-category"><option value="all">כל הקטגוריות</option>${state.categories.map(c => `<option value="${esc(c.id)}" ${state.filters.category === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
      <select class="control" id="filter-status"><option value="all">כל הסטטוסים</option>${STATUS.filter(s => s !== STATUS[2]).map(s => `<option value="${esc(s)}" ${state.filters.status === s ? "selected" : ""}>${esc(s)}</option>`).join("")}<option value="${STATUS[2]}" ${state.filters.status === STATUS[2] ? "selected" : ""}>${isManager() ? "ממתין לאישוריי" : STATUS[2]}</option></select>
      <select class="control" id="filter-priority"><option value="all">כל רמות הדחיפות</option>${PRIORITIES.map(p => `<option value="${p}" ${state.filters.priority === p ? "selected" : ""}>${p}</option>`).join("")}</select>
      ${soon ? `<span class="badge" style="background:#fff4df;color:#a86a10">◷ ${soon} קרובות</span>` : ""}
    </div>
    <div class="table-wrap task-table-wrap"><table class="task-table"><thead><tr><th>סטטוס</th><th>שם המשימה</th><th>קטגוריה</th><th>ספק / איש קשר</th><th>דחיפות</th><th>הערות</th><th>מסקנות / לקחים</th><th>דד־ליין</th><th>קבצים</th><th>פעולה</th></tr></thead><tbody>${tasks.length ? tasks.map(taskRow).join("") : `<tr><td colspan="10"><div class="empty">לא נמצאו משימות בסינון הנוכחי</div></td></tr>`}</tbody></table></div>
    <div class="footer-note">${state.demo ? "הדגמה מקומית — הנתונים אינם משותפים לצוות" : "הנתונים נשמרים ב-Supabase ומתעדכנים בין חברי הצוות בזמן אמת"} · משימות באיחור באדום, ומשימות ליומיים הקרובים בכתום</div>
  </main></div>`;
  bindMainEvents();
  if (state.drawerTaskId) renderTaskDrawer();
}
function renderEventsDashboard() {
  const active = state.events.filter(event => !isPastEvent(event));
  const history = state.events.filter(event => !active.includes(event));
  const selectedLead = state.filters.lead;
  const leads = state.profiles.filter(profile => profile.role !== "manager");
  const filterEvents = events => events.filter(event => selectedLead === "all" || event.event_lead_id === selectedLead);
  const eventCard = event => {
    const risk = eventRisk(event);
    return `<article class="event-tile" data-event-open="${esc(event.id)}">
    <div class="tile-top"><div><span class="badge ${event.status === "פעיל" ? "status-progress" : "status-done"}">${event.status === "פעיל" ? "קרוב / פעיל" : "הסתיים"}</span>${risk.atRisk ? `<span class="badge risk-flag">⚠ בסיכון</span>` : ""}<h2>${esc(event.name)}</h2></div>
      <button class="button small" data-event-clone="${esc(event.id)}">⧉ שכפול</button></div>
    <div class="tile-meta"><span>▦ ${fmtDate(event.event_date)}</span><span>⌖ ${esc(event.location || "מיקום לא הוגדר")}</span><span>♙ ${Number(event.expected_participants || 0).toLocaleString("he-IL")} משתתפים</span><span>♧ מוביל/ת: ${esc(eventLeadName(event))}</span></div>
    <div class="tile-progress"><div class="progress-track"><div class="progress-fill" style="width:${progress(event)}%"></div></div><strong>${progress(event)}%</strong><span>התקדמות</span></div>
    <button class="button small tile-open" data-event-open="${esc(event.id)}">פתיחת לוח המשימות ←</button>
  </article>`;
  };
  const section = (title, items, empty) => `<section class="dashboard-section"><div class="section-head"><div class="section-title">${title}<small>${items.length} אירועים</small></div></div><div class="event-grid">${items.length ? items.map(eventCard).join("") : `<div class="empty dashboard-empty">${empty}</div>`}</div></section>`;
  const yearOptions = [...new Set([new Date().getFullYear(), ...state.events.map(event => Number(dateOnly(event.event_date).slice(0, 4))).filter(Number.isFinite)])].sort((a, b) => b - a);
  if (!yearOptions.includes(Number(state.timelineYear))) state.timelineYear = yearOptions[0] || new Date().getFullYear();
  const annualView = isManager() && state.dashboardView === "timeline";
  document.querySelector("#app").innerHTML = `${state.demo ? `<div class="demo-banner">מצב הדגמה מקומי — הנתונים אינם משותפים. חיבור Supabase יאפשר סנכרון צוותי.</div>` : ""}
    <div class="app-shell"><header class="topbar"><div class="brand"><span class="brand-mark">✦</span><span>תכנון אירועים</span></div><nav class="main-nav"><button class="nav-button active" id="nav-events">כל האירועים</button><button class="nav-button" id="nav-vendors">מאגר ספקים ואנשי קשר</button></nav><div class="top-actions">${isManager() ? `<button class="button" id="categories-open">⚙ הגדרות קטגוריות</button>` : ""}
      <div class="user-box"><span class="avatar">${esc(state.user.full_name?.slice(0, 1) || "מ")}</span><span>${esc(state.user.full_name || state.user.email)}<br><small>${isManager() ? "מנהלת" : "צוות הפקה"}</small></span></div><button class="button icon" id="logout" title="יציאה">↪</button>
    </div></header><main class="page">
      <div class="welcome"><div><h1>כל האירועים</h1><div class="subheading">תמונת מצב מלאה של אירועי הצוות</div></div><button class="button primary" id="new-event">＋ יצירת אירוע חדש</button></div>
      <div class="toolbar dashboard-toolbar"><span class="filter-label">סינון לפי עובד/ת מוביל/ה</span><select class="control" id="filter-lead"><option value="all">כל העובדים המובילים</option>${leads.map(person => `<option value="${esc(person.id)}" ${selectedLead === person.id ? "selected" : ""}>${esc(person.full_name)}</option>`).join("")}</select>
        ${isManager() ? `<div class="dashboard-view-toggle" role="group" aria-label="תצוגת אירועים"><button class="button small ${!annualView ? "primary" : ""}" type="button" data-dashboard-view="cards">כרטיסיות</button><button class="button small ${annualView ? "primary" : ""}" type="button" data-dashboard-view="timeline">מבט על שנתי</button></div>` : ""}
        ${annualView ? `<label class="filter-label" for="timeline-year">שנה</label><select class="control" id="timeline-year">${yearOptions.map(year => `<option value="${year}" ${Number(state.timelineYear) === year ? "selected" : ""}>${year}</option>`).join("")}</select>` : ""}
      </div>
      ${annualView ? `<section class="annual-overview"><div class="annual-heading"><div><h2>מבט על שנתי · ${Number(state.timelineYear)}</h2><p>אירועים, התקדמות, עומסים והתרעות סיכון</p></div><div class="timeline-legend"><span class="legend-dot conflict"></span>התנגשות בלוח זמנים<span class="legend-dot risk"></span>אירוע בסיכון</div></div>${timelineMarkup(Number(state.timelineYear), filterEvents(state.events))}</section>` :
    `${section("אירועים קרובים ופעילים", filterEvents(active), "אין אירועים פעילים בסינון הנבחר.")}${section("אירועים שהסתיימו · היסטוריה", filterEvents(history), "אין אירועים שהסתיימו בסינון הנבחר.")}`}
      ${!state.events.length ? `<div class="empty"><button class="button primary" id="new-event-empty">＋ יצירת אירוע ראשון</button></div>` : ""}
      <div class="footer-note">${state.demo ? "נתוני הדגמה מקומיים בלבד" : "נתוני האירועים נשמרים בבסיס הנתונים המרכזי ומסתנכרנים בזמן אמת"}</div>
    </main></div>`;
  document.querySelector("#logout")?.addEventListener("click", logout);
  bindNavigation();
  document.querySelector("#new-event")?.addEventListener("click", () => openEventModal());
  document.querySelector("#new-event-empty")?.addEventListener("click", () => openEventModal());
  document.querySelector("#categories-open")?.addEventListener("click", renderCategoryModal);
  document.querySelector("#filter-lead")?.addEventListener("change", event => { state.filters.lead = event.target.value; renderEventsDashboard(); });
  document.querySelectorAll("[data-dashboard-view]").forEach(button => button.addEventListener("click", () => { state.dashboardView = button.dataset.dashboardView; renderEventsDashboard(); }));
  document.querySelector("#timeline-year")?.addEventListener("change", event => { state.timelineYear = Number(event.target.value); renderEventsDashboard(); });
  document.querySelector("#app").addEventListener("click", event => {
    const cloneButton = event.target.closest("[data-event-clone]");
    if (cloneButton) {
      event.stopPropagation();
      const source = state.events.find(item => item.id === cloneButton.dataset.eventClone);
      if (source) openEventModal(source, { clone: true });
      return;
    }
    const eventCard = event.target.closest("[data-event-open]");
    if (eventCard) {
      state.selectedEventId = eventCard.dataset.eventOpen; state.page = "event"; state.filters.query = "";
      render();
    }
  });
}
function bindNavigation() {
  document.querySelector("#nav-events")?.addEventListener("click", () => { state.page = "dashboard"; render(); });
  document.querySelector("#nav-vendors")?.addEventListener("click", () => { state.page = "vendors"; render(); });
}
function visibleVendors() {
  const { query, category, rating } = state.vendorFilters;
  return state.vendors.filter(vendor => {
    if (category !== "all" && vendor.category_id !== category) return false;
    if (rating !== "all" && vendor.rating !== rating) return false;
    if (query && !`${vendor.name} ${vendor.contact_person || ""} ${vendor.phone || ""} ${vendor.email || ""} ${vendor.manager_notes || ""}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }).sort((a, b) => a.name.localeCompare(b.name, "he"));
}
function vendorRows() {
  return visibleVendors().map(vendor => `<tr><td><strong>${esc(vendor.name)}</strong>${vendor.contact_person ? `<div class="task-desc">${esc(vendor.contact_person)}</div>` : ""}</td>
    <td>${esc(categoryName(vendor.category_id))}</td><td><span class="badge ${vendor.rating === "מומלץ מאוד" ? "status-done" : vendor.rating === "לא להזמין שוב" ? "status-revision" : "status-progress"}">${esc(vendor.rating || "רגיל")}</span></td>
    <td>${vendor.phone ? `<a href="tel:${esc(vendor.phone.replace(/[^+\d]/g, ""))}">${esc(vendor.phone)}</a>` : "—"}</td><td>${vendor.email ? `<a href="mailto:${esc(vendor.email)}">${esc(vendor.email)}</a>` : "—"}</td>
    <td>${vendor.is_approved_supplier ? `<span class="badge status-done">ספק מאושר</span>` : "—"}</td><td class="vendor-notes">${esc(vendor.manager_notes || "—")}</td>
    <td><div class="button-row"><button type="button" class="button small" data-vendor-copy="${esc(vendor.id)}">העתקת פרטים</button>${isManager() || vendor.created_by === state.user.id ? `<button type="button" class="button small" data-vendor-edit="${esc(vendor.id)}">עריכה</button>` : ""}</div></td></tr>`).join("");
}
function renderVendorsDirectory() {
  document.querySelector("#app").innerHTML = `${state.demo ? `<div class="demo-banner">מצב הדגמה מקומי — הנתונים אינם משותפים. הגדירו Supabase בקובץ config.js לעבודה צוותית בזמן אמת.</div>` : ""}
    <div class="app-shell"><header class="topbar"><div class="brand"><span class="brand-mark">✦</span><span>תכנון אירועים</span></div><nav class="main-nav"><button class="nav-button" id="nav-events">כל האירועים</button><button class="nav-button active" id="nav-vendors">מאגר ספקים ואנשי קשר</button></nav>
      <div class="top-actions">${isManager() ? `<button class="button" id="categories-open">⚙ הגדרות קטגוריות</button>` : ""}<div class="user-box"><span class="avatar">${esc(state.user.full_name?.slice(0, 1) || "מ")}</span><span>${esc(state.user.full_name || state.user.email)}<br><small>${isManager() ? "מנהלת" : "צוות הפקה"}</small></span></div><button class="button icon" id="logout" title="יציאה">↪</button></div>
    </header><main class="page"><div class="welcome"><div><h1>מאגר ספקים ואנשי קשר</h1><div class="subheading">פרטי קשר, המלצות ולקחים מספקי הצוות</div></div><button class="button primary" id="new-vendor">＋ הוספת ספק חדש</button></div>
      <div class="toolbar"><div class="search"><span class="search-icon">⌕</span><input class="control" id="vendor-search" placeholder="חיפוש שם, טלפון, מייל או הערה…" value="${esc(state.vendorFilters.query)}" /></div>
        <select class="control" id="vendor-category"><option value="all">כל התחומים</option>${state.categories.map(category => `<option value="${esc(category.id)}" ${state.vendorFilters.category === category.id ? "selected" : ""}>${esc(category.name)}</option>`).join("")}</select>
        <select class="control" id="vendor-rating"><option value="all">כל ההמלצות</option>${VENDOR_RATINGS.map(rating => `<option value="${esc(rating)}" ${state.vendorFilters.rating === rating ? "selected" : ""}>${esc(rating)}</option>`).join("")}</select>
      </div>
      <div class="table-wrap"><table class="vendor-table"><thead><tr><th>ספק / איש קשר</th><th>תחום</th><th>המלצה</th><th>טלפון</th><th>דוא״ל</th><th>אישור רכש</th><th>הערות מנהלת</th><th>פעולות</th></tr></thead><tbody>${vendorRows() || `<tr><td colspan="8"><div class="empty">לא נמצאו ספקים. ניתן להוסיף ספק חדש.</div></td></tr>`}</tbody></table></div>
      <div class="footer-note">${state.demo ? "נתוני הדגמה מקומיים בלבד" : "מאגר הספקים נשמר ב-Supabase ומסתנכרן בזמן אמת"} · הוספת ספק פתוחה לכל הצוות; מסקנות המנהלת הן לקריאה בלבד עבור עובדים</div>
    </main></div>`;
  bindNavigation();
  document.querySelector("#logout")?.addEventListener("click", logout);
  document.querySelector("#categories-open")?.addEventListener("click", renderCategoryModal);
  document.querySelector("#new-vendor")?.addEventListener("click", () => openVendorModal());
  document.querySelector("#vendor-search")?.addEventListener("input", event => { state.vendorFilters.query = event.target.value; refreshVendorTable(); });
  document.querySelector("#vendor-category")?.addEventListener("change", event => { state.vendorFilters.category = event.target.value; refreshVendorTable(); });
  document.querySelector("#vendor-rating")?.addEventListener("change", event => { state.vendorFilters.rating = event.target.value; refreshVendorTable(); });
  document.querySelector(".vendor-table tbody")?.addEventListener("click", async event => {
    const edit = event.target.closest("[data-vendor-edit]");
    if (edit) { const vendor = vendorById(edit.dataset.vendorEdit); if (vendor) openVendorModal(vendor); return; }
    const copy = event.target.closest("[data-vendor-copy]");
    if (copy) {
      const vendor = vendorById(copy.dataset.vendorCopy); if (!vendor) return;
      try { await navigator.clipboard.writeText([vendor.name, vendor.contact_person, vendor.phone, vendor.email].filter(Boolean).join(" · ")); toast("פרטי הספק הועתקו"); }
      catch (error) { toast(`העתקת הפרטים נכשלה: ${error.message}`); }
    }
  });
}
function refreshVendorTable() {
  const body = document.querySelector(".vendor-table tbody"); if (!body) return;
  body.innerHTML = vendorRows() || `<tr><td colspan="8"><div class="empty">לא נמצאו ספקים. ניתן להוסיף ספק חדש.</div></td></tr>`;
}
function openVendorModal(vendor = null, options = {}) {
  const isNew = !vendor, taskCategory = options.categoryId || state.categories[0]?.id || "";
  const canEdit = isNew || isManager() || vendor.created_by === state.user.id;
  const categoryId = vendor?.category_id || taskCategory;
  drawOverlay(`<section class="modal vendor-modal" role="dialog" aria-modal="true"><div class="modal-head"><h2>${isNew ? "הוספת ספק חדש" : "עריכת פרטי ספק"}</h2><button class="button icon" id="close-vendor-modal">×</button></div>
    ${!isManager() && vendor ? `<div class="notice">הערות והמלצות מנהלת מוצגות לקריאה בלבד.</div>` : ""}
    <form id="vendor-form"><div class="form-grid">
      <div class="field full"><label for="vendor-name">שם הספק / איש הקשר *</label><input class="control" id="vendor-name" name="name" required value="${esc(vendor?.name || "")}" ${canEdit ? "" : "disabled"} /></div>
      <div class="field"><label for="vendor-category-id">תחום עיסוק</label><select class="control" id="vendor-category-id" name="category_id" ${canEdit ? "" : "disabled"}>${state.categories.map(category => `<option value="${esc(category.id)}" ${category.id === categoryId ? "selected" : ""}>${esc(category.name)}</option>`).join("")}</select></div>
      <div class="field"><label for="vendor-contact">איש קשר ראשי</label><input class="control" id="vendor-contact" name="contact_person" value="${esc(vendor?.contact_person || "")}" ${canEdit ? "" : "disabled"} /></div>
      <div class="field"><label for="vendor-phone">טלפון</label><input class="control" id="vendor-phone" name="phone" type="tel" value="${esc(vendor?.phone || "")}" ${canEdit ? "" : "disabled"} /></div>
      <div class="field"><label for="vendor-email">דוא״ל</label><input class="control" id="vendor-email" name="email" type="email" value="${esc(vendor?.email || "")}" ${canEdit ? "" : "disabled"} /></div>
      ${isManager() ? `<div class="field"><label for="vendor-rating-id">סטטוס המלצה</label><select class="control" id="vendor-rating-id" name="rating">${VENDOR_RATINGS.map(rating => `<option ${rating === (vendor?.rating || "רגיל") ? "selected" : ""}>${rating}</option>`).join("")}</select></div><div class="field"><label class="checkbox-field"><input type="checkbox" name="is_approved_supplier" ${vendor?.is_approved_supplier ? "checked" : ""} /> ספק מאושר רכש</label></div>` : `<div class="field"><label>סטטוס המלצה</label><div class="control readonly-value">${esc(vendor?.rating || "רגיל")}</div></div><div class="field"><label>אישור רכש</label><div class="control readonly-value">${vendor?.is_approved_supplier ? "ספק מאושר" : "לא מסומן"}</div></div>`}
      ${isManager() ? `<div class="field full"><label for="vendor-manager-notes">הערות ולקחים של המנהלת</label><textarea class="control" id="vendor-manager-notes" name="manager_notes">${esc(vendor?.manager_notes || "")}</textarea></div>` : vendor?.manager_notes ? `<div class="field full"><label>הערות ולקחים של המנהלת</label><div class="lessons-reading">${esc(vendor.manager_notes).replace(/\n/g, "<br>")}</div></div>` : ""}
    </div><div class="modal-actions"><button type="button" class="button" id="cancel-vendor-modal">${canEdit ? "ביטול" : "סגירה"}</button>${canEdit ? `<button type="submit" class="button primary">שמירה</button>` : ""}</div></form></section>`);
  const close = () => {
    document.querySelector("#overlay-root")?.remove();
    if (options.returnToTask && state.drawerTaskId) renderTaskDrawer();
  };
  document.querySelector("#overlay-root").addEventListener("click", event => {
    if (event.target.id === "overlay-root" && options.returnToTask && state.drawerTaskId) renderTaskDrawer();
  });
  document.querySelector("#close-vendor-modal").addEventListener("click", close);
  document.querySelector("#cancel-vendor-modal").addEventListener("click", close);
  document.querySelector("#vendor-form").addEventListener("submit", async event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const savedVendor = {
      ...(vendor || {}), id: vendor?.id || uid(), created_by: vendor?.created_by || state.user.id,
      name: values.name.trim(), category_id: values.category_id || null, contact_person: values.contact_person.trim(),
      phone: values.phone.trim(), email: values.email.trim(),
      rating: isManager() ? values.rating : vendor?.rating || "רגיל",
      manager_notes: isManager() ? values.manager_notes.trim() : vendor?.manager_notes || "",
      is_approved_supplier: isManager() ? event.currentTarget.elements.is_approved_supplier.checked : vendor?.is_approved_supplier || false
    };
    try {
      await persistVendor(savedVendor);
      if (options.returnToTask) {
        state.taskDraft = { ...(state.taskDraft || {}), vendor_id: savedVendor.id };
        close();
      } else {
        close(); if (state.page === "vendors") renderVendorsDirectory(); else render();
      }
      toast(isNew ? "הספק נוסף למאגר" : "פרטי הספק עודכנו");
    } catch (error) { toast(`שמירת הספק נכשלה: ${error.message}`); }
  });
}
function taskRow(task) {
  const due = dueLabel(task.due_date), dueClass = task.status === STATUS[4] ? "" : due.cls, dueText = task.status === STATUS[4] ? fmtDate(task.due_date) : due.text;
  const canQuickSubmit = !isManager() && task.status !== STATUS[2] && task.status !== STATUS[4];
  const canQuickApprove = isManager() && task.status === STATUS[2];
  const canEdit = isManager() || task.assignee_id === state.user.id;
  const vendor = vendorById(task.vendor_id);
  const vendorCell = `<select class="inline-vendor" data-task-vendor-select="${esc(task.id)}" aria-label="ספק למשימה ${esc(task.title)}" ${canEdit ? "" : "disabled"}>${renderTaskVendorOptions(task.category_id, task.vendor_id, false)}</select>${vendor ? `<div class="task-vendor"><strong>${esc(vendor.name)}</strong>${vendor.phone ? `<a data-task-vendor href="tel:${esc(vendor.phone.replace(/[^+\d]/g, ""))}">${esc(vendor.phone)}</a>` : ""}</div>` : ""}`;
  const lessonCell = task.lessons || isManager() ? `<button type="button" class="button small lesson-button ${task.lessons ? "has-lesson" : ""}" data-task-lesson="${esc(task.id)}" aria-label="${task.lessons ? "צפייה במסקנות המשימה" : "הוספת מסקנה למשימה"}" title="${task.lessons ? "מסקנה קיימת — פתיחה לקריאה" : "הוספת מסקנה"}">💡 ${task.lessons ? "יש מסקנה" : isManager() ? "הוספה" : ""}</button>` : "—";
  return `<tr data-open-task="${esc(task.id)}"><td data-label="סטטוס">${statusBadge(task.status)}</td><td data-label="שם המשימה"><div class="task-name">${esc(task.title)}</div><div class="task-desc">${esc(task.description || "")}</div></td>
  <td data-label="קטגוריה"><span class="badge category-chip">${esc(categoryName(task.category_id))}</span></td><td data-label="ספק / איש קשר">${vendorCell}</td>
  <td data-label="דחיפות"><span class="priority-${task.priority === "דחוף" ? "urgent" : task.priority === "בינוני" ? "medium" : "normal"}">${esc(task.priority)}</span></td><td data-label="הערות"><input class="inline-note" data-task-note="${esc(task.id)}" aria-label="הערות למשימה ${esc(task.title)}" value="${esc(task.notes || "")}" placeholder="הוספת הערה…" ${canEdit ? "" : "disabled"} /></td><td data-label="מסקנות / לקחים">${lessonCell}</td><td data-label="דד־ליין"><span class="due ${dueClass}">${esc(dueText)}</span><div class="task-desc">${fmtDate(task.due_date)}</div></td>
  <td data-label="קבצים">${task.attachments?.length ? `<span title="${task.attachments.length} קבצים">📎 ${task.attachments.length}</span>` : "—"}</td><td data-label="פעולה">${canQuickSubmit ? `<button class="button small quick-action" data-submit-task="${esc(task.id)}">שליחה לאישור</button>` : canQuickApprove ? `<button class="button small quick-action" data-approve-task="${esc(task.id)}">אישור</button>` : "—"}</td></tr>`;
}
function bindMainEvents() {
  bindNavigation();
  document.querySelector("#logout")?.addEventListener("click", logout);
  document.querySelector("#back-events")?.addEventListener("click", () => { state.page = "dashboard"; render(); });
  document.querySelector("#event-select")?.addEventListener("change", e => { state.selectedEventId = e.target.value; render(); });
  document.querySelector("#new-event")?.addEventListener("click", () => openEventModal());
  document.querySelector("#clone-event")?.addEventListener("click", () => openEventModal(currentEvent(), { clone: true }));
  document.querySelector("#edit-event")?.addEventListener("click", () => openEventModal(currentEvent(), { edit: true }));
  document.querySelector("#save-event-lessons")?.addEventListener("click", async () => {
    try {
      await persistEvent({ ...currentEvent(), general_lessons: document.querySelector("#event-lessons").value.trim() }, true);
      render(); toast("המסקנות הכלליות נשמרו");
    } catch (error) { toast(`שמירת המסקנות נכשלה: ${error.message}`); }
  });
  document.querySelector("#delete-event-lessons")?.addEventListener("click", async () => {
    if (!confirm("למחוק את המסקנות הכלליות מהאירוע?")) return;
    try { await persistEvent({ ...currentEvent(), general_lessons: "" }, true); render(); toast("המסקנות הכלליות נמחקו"); }
    catch (error) { toast(`מחיקת המסקנות נכשלה: ${error.message}`); }
  });
  document.querySelector("#new-task")?.addEventListener("click", () => openTaskDrawer());
  document.querySelector("#categories-open")?.addEventListener("click", renderCategoryModal);
  document.querySelector("#export-menu-toggle")?.addEventListener("click", () => document.querySelector("#export-options")?.classList.toggle("hidden"));
  document.querySelector("#export-options")?.addEventListener("click", event => {
    const option = event.target.closest("[data-export]"); if (!option) return;
    document.querySelector("#export-options").classList.add("hidden");
    if (option.dataset.export === "pdf") exportProductionBookPdf();
    else void exportProductionBookXlsx();
  });
  document.querySelector("#search")?.addEventListener("input", e => { state.filters.query = e.target.value; rerenderTable(); });
  [["category", "category"], ["status", "status"], ["priority", "priority"]].forEach(([id, key]) => {
    document.querySelector(`#filter-${id}`)?.addEventListener("change", e => { state.filters[key] = e.target.value; render(); });
  });
  document.querySelector("tbody")?.addEventListener("click", async event => {
    if (event.target.closest("[data-task-vendor-select]")) { event.stopPropagation(); return; }
    if (event.target.closest("[data-task-vendor]")) { event.stopPropagation(); return; }
    if (event.target.closest("[data-task-note]")) { event.stopPropagation(); return; }
    const lessonButton = event.target.closest("[data-task-lesson]");
    if (lessonButton) {
      event.stopPropagation();
      const task = state.tasks.find(item => item.id === lessonButton.dataset.taskLesson);
      if (task) openTaskLessonModal(task);
      return;
    }
    const submit = event.target.closest("[data-submit-task]"), approve = event.target.closest("[data-approve-task]");
    if (submit) { event.stopPropagation(); await submitForApproval(submit.dataset.submitTask); return; }
    if (approve) {
      event.stopPropagation();
      try { await updateTask(approve.dataset.approveTask, { status: STATUS[4] }); toast("המשימה אושרה"); }
      catch (error) { toast(`אישור המשימה נכשל: ${error.message}`); }
      return;
    }
    const row = event.target.closest("[data-open-task]"); if (row) openTaskDrawer(row.dataset.openTask);
  });
  document.querySelector("tbody")?.addEventListener("change", async event => {
    const vendorSelect = event.target.closest("[data-task-vendor-select]");
    if (vendorSelect) {
      const task = state.tasks.find(item => item.id === vendorSelect.dataset.taskVendorSelect); if (!task) return;
      try { await persistTask({ ...task, vendor_id: vendorSelect.value || null }); render(); toast("הספק המשויך עודכן"); }
      catch (error) { toast(`עדכון הספק נכשל: ${error.message}`); render(); }
      return;
    }
    const input = event.target.closest("[data-task-note]"); if (!input) return;
    const task = state.tasks.find(item => item.id === input.dataset.taskNote); if (!task) return;
    try { await persistTask({ ...task, notes: input.value }); toast("ההערה נשמרה"); }
    catch (error) { toast(`שמירת ההערה נכשלה: ${error.message}`); }
  });
  document.querySelector("#new-event-empty")?.addEventListener("click", () => openEventModal());
}
function rerenderTable() {
  const tbody = document.querySelector("tbody"); if (!tbody) return;
  const tasks = visibleTasks(); tbody.innerHTML = tasks.length ? tasks.map(taskRow).join("") : `<tr><td colspan="10"><div class="empty">לא נמצאו משימות בסינון הנוכחי</div></td></tr>`;
  const count = document.querySelector(".section-title small"); if (count) count.textContent = `${tasks.length} משימות מוצגות`;
}
async function logout() {
  if (!state.demo && supabase) await supabase.auth.signOut();
  state.user = null; state.drawerTaskId = null; state.page = "dashboard"; render();
}
function drawOverlay(content, cls = "") {
  document.querySelector("#overlay-root")?.remove();
  document.body.insertAdjacentHTML("beforeend", `<div id="overlay-root" class="overlay ${cls}">${content}</div>`);
  document.querySelector("#overlay-root").addEventListener("click", e => { if (e.target.id === "overlay-root") e.currentTarget.remove(); });
}
function openTaskDrawer(id = null) {
  state.pendingAttachments = [];
  state.taskDraft = null;
  state.drawerTaskId = id || "new";
  renderTaskDrawer();
}
function openTaskLessonModal(task) {
  const canEdit = isManager();
  drawOverlay(`<section class="modal lesson-modal" role="dialog" aria-modal="true"><div class="modal-head"><div><h2>מסקנות / לקחים</h2><div class="subheading">${esc(task.title)}</div></div><button class="button icon" id="close-lesson">×</button></div>
    ${canEdit ? `<form id="lesson-form"><div class="field"><label for="lesson-text">המלצה לאירועים הבאים</label><textarea class="control lesson-editor" id="lesson-text" name="lessons" placeholder="תעדו מסקנה או המלצה שכדאי לזכור">${esc(task.lessons || "")}</textarea></div><div class="modal-actions"><button type="button" class="button" id="cancel-lesson">ביטול</button>${task.lessons ? `<button type="button" class="button danger" id="delete-lesson">מחיקת מסקנה</button>` : ""}<button type="submit" class="button primary">שמירה</button></div></form>` :
    `<div class="lessons-reading">${esc(task.lessons || "").replace(/\n/g, "<br>")}</div><div class="modal-actions"><button type="button" class="button" id="cancel-lesson">סגירה</button></div>`}
  </section>`);
  const close = () => document.querySelector("#overlay-root")?.remove();
  document.querySelector("#close-lesson").addEventListener("click", close);
  document.querySelector("#cancel-lesson").addEventListener("click", close);
  document.querySelector("#lesson-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    try { await persistTask({ ...task, lessons: document.querySelector("#lesson-text").value.trim() }); close(); render(); toast("מסקנת המשימה נשמרה"); }
    catch (error) { toast(`שמירת המסקנה נכשלה: ${error.message}`); }
  });
  document.querySelector("#delete-lesson")?.addEventListener("click", async () => {
    try { await persistTask({ ...task, lessons: "" }); close(); render(); toast("מסקנת המשימה נמחקה"); }
    catch (error) { toast(`מחיקת המסקנה נכשלה: ${error.message}`); }
  });
}
function renderTaskDrawer() {
  const task = state.tasks.find(t => t.id === state.drawerTaskId), event = currentEvent();
  const defaultCategory = state.categories[0]?.id;
  const data = { ...(task || { title: "", description: "", notes: "", lessons: "", category_id: defaultCategory, assignee_id: event.event_lead_id || state.user.id, priority: "רגיל", days_before_event: state.categories.find(c => c.id === defaultCategory)?.default_days_before || 1, due_date: addDays(event.event_date, state.categories.find(c => c.id === defaultCategory)?.default_days_before || 1), status: STATUS[0], attachments: [], feedback_history: [] }), ...(state.taskDraft || {}) };
  const editable = !task || isManager() || task.assignee_id === state.user.id;
  const displayedAttachments = [...(data.attachments || []), ...(!task ? state.pendingAttachments || [] : [])];
  const attachments = displayedAttachments.map((file, i) => `<div class="attachment"><a href="${esc(file.url)}" target="_blank" rel="noopener">${esc(file.name)}</a>${editable ? `<button class="button icon small" type="button" data-remove-attachment="${i}">×</button>` : ""}</div>`).join("");
  const history = (data.feedback_history || []).map(item => `<div class="feedback">${esc(item.text)}<small>${esc(item.author || "מנהלת")} · ${fmtDate(item.created_at)}</small></div>`).join("");
  const selectedVendor = vendorById(data.vendor_id);
  const showAllVendors = state.taskDraft?.show_all_vendors === true;
  drawOverlay(`<aside class="drawer" role="dialog" aria-modal="true" aria-label="פרטי משימה">
    <div class="drawer-head"><div><h2>${task ? "עריכת משימה" : "משימה חדשה"}</h2><p>${esc(event.name)}</p></div><button class="button icon" type="button" id="close-drawer">×</button></div>
    <form id="task-form" data-id="${esc(task?.id || "")}"><div class="form-grid">
      <div class="field full"><label for="task-title">שם המשימה *</label><input class="control" id="task-title" name="title" value="${esc(data.title)}" required ${editable ? "" : "disabled"} /></div>
      <div class="field full"><label for="task-description">פירוט והערות</label><textarea class="control" id="task-description" name="description" ${editable ? "" : "disabled"}>${esc(data.description || "")}</textarea></div>
      <div class="field full"><label for="task-notes">הערות מהירות</label><textarea class="control" id="task-notes" name="notes" placeholder="תזכורות, טלפונים של ספקים או עדכונים קצרים" ${editable ? "" : "disabled"}>${esc(data.notes || "")}</textarea></div>
      <div class="field full"><label for="task-lessons">מסקנות / לקחים מהמשימה</label><textarea class="control" id="task-lessons" name="lessons" placeholder="${isManager() ? "המלצות ותובנות לשימוש באירועים הבאים" : ""}" ${isManager() ? "" : "readonly"}>${esc(data.lessons || "")}</textarea>${!isManager() ? `<span class="footer-note">המסקנות מוצגות לקריאה בלבד</span>` : ""}</div>
      <div class="field"><label for="task-category">קטגוריה</label><select class="control" id="task-category" name="category_id" ${editable ? "" : "disabled"}>${state.categories.map(c => `<option value="${esc(c.id)}" ${c.id === data.category_id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
      <div class="field full"><label for="task-vendor">ספק / איש קשר משויך</label><select class="control" id="task-vendor" name="vendor_id" ${editable ? "" : "disabled"}>${renderTaskVendorOptions(data.category_id, data.vendor_id, showAllVendors)}</select>${selectedVendor ? `<div class="task-vendor-preview"><strong>${esc(selectedVendor.name)}</strong>${selectedVendor.phone ? ` · <a href="tel:${esc(selectedVendor.phone.replace(/[^+\d]/g, ""))}">${esc(selectedVendor.phone)}</a>` : ""}</div>` : ""}<label class="checkbox-field"><input type="checkbox" id="show-all-vendors" ${showAllVendors ? "checked" : ""} ${editable ? "" : "disabled"} /> הצגת כל הספקים, גם מתחומים אחרים</label>${editable ? `<button class="button small" type="button" id="add-task-vendor">＋ הוספת ספק חדש</button>` : ""}</div>
      ${isManager() ? `<div class="field"><label for="task-assignee">אחראי/ת משימה (חריג)</label><select class="control" id="task-assignee" name="assignee_id" ${editable ? "" : "disabled"}>${state.profiles.filter(p => p.role !== "manager").map(p => `<option value="${esc(p.id)}" ${p.id === data.assignee_id ? "selected" : ""}>${esc(p.full_name)}</option>`).join("")}</select></div>` : `<input type="hidden" name="assignee_id" value="${esc(data.assignee_id || event.event_lead_id || state.user.id)}" />`}
      <div class="field"><label for="task-priority">רמת דחיפות</label><select class="control" id="task-priority" name="priority" ${editable ? "" : "disabled"}>${PRIORITIES.map(p => `<option ${p === data.priority ? "selected" : ""}>${p}</option>`).join("")}</select></div>
      <div class="field"><label for="task-status">סטטוס</label><select class="control" id="task-status" name="status" ${editable && (isManager() || !task || data.status !== STATUS[2]) ? "" : "disabled"}>${STATUS.map(s => `<option ${s === data.status ? "selected" : ""}>${s}</option>`).join("")}</select></div>
      <div class="field"><label for="task-days">ימים לפני האירוע</label><input class="control" id="task-days" name="days_before_event" type="number" min="0" value="${Number(data.days_before_event || 0)}" ${editable ? "" : "disabled"} /></div>
      <div class="field"><label for="task-due">תאריך יעד</label><input class="control" id="task-due" name="due_date" type="date" value="${dateOnly(data.due_date)}" ${editable ? "" : "disabled"} /></div>
      <div class="field full"><label>קבצים מצורפים</label><div class="attachments">${attachments || `<span class="footer-note">אין קבצים מצורפים</span>`}</div></div>
      ${editable ? `<div class="field full"><label for="task-file">העלאת קובץ</label><input class="control" id="task-file" type="file" /></div>` : ""}
    </div>
    ${history ? `<div class="feedback-list"><strong>הערות מנהלת</strong>${history}</div>` : ""}
    ${task && isManager() && task.status === STATUS[2] ? `<div class="button-row" style="margin-top:14px"><button type="button" class="button primary" id="approve-task-drawer">אישור משימה</button><button type="button" class="button danger" id="return-task-drawer">החזרה לתיקון</button></div>` : ""}
    <div class="drawer-actions">${task && isManager() ? `<button type="button" class="button danger" id="delete-task">מחיקת משימה</button>` : "<span></span>"}<div class="button-row">${task && !isManager() && task.status !== STATUS[2] && task.status !== STATUS[4] ? `<button type="button" class="button" id="drawer-submit">שליחה לאישור</button>` : ""}<button class="button primary" type="submit" ${editable ? "" : "disabled"}>שמירת משימה</button></div></div></form>
  </aside>`);
  document.querySelector("#close-drawer").addEventListener("click", closeDrawer);
  document.querySelector("#task-category")?.addEventListener("change", e => {
    const category = state.categories.find(c => c.id === e.target.value); if (!category) return;
    const days = document.querySelector("#task-days"); days.value = category.default_days_before;
    document.querySelector("#task-due").dataset.manualDue = "";
    document.querySelector("#task-due").value = addDays(currentEvent().event_date, category.default_days_before);
    state.taskDraft = { ...(state.taskDraft || {}), category_id: e.target.value };
    document.querySelector("#task-vendor").innerHTML = renderTaskVendorOptions(e.target.value, document.querySelector("#task-vendor").value, document.querySelector("#show-all-vendors").checked);
  });
  document.querySelector("#show-all-vendors")?.addEventListener("change", event => {
    state.taskDraft = { ...(state.taskDraft || {}), show_all_vendors: event.target.checked };
    document.querySelector("#task-vendor").innerHTML = renderTaskVendorOptions(document.querySelector("#task-category").value, document.querySelector("#task-vendor").value, event.target.checked);
  });
  document.querySelector("#add-task-vendor")?.addEventListener("click", () => {
    const form = document.querySelector("#task-form");
    state.taskDraft = { ...Object.fromEntries(new FormData(form)), show_all_vendors: document.querySelector("#show-all-vendors").checked };
    state.taskDraft.due_date = document.querySelector("#task-due").value;
    openVendorModal(null, { returnToTask: true, categoryId: document.querySelector("#task-category").value });
  });
  document.querySelector("#task-days")?.addEventListener("input", e => { document.querySelector("#task-due").dataset.manualDue = ""; document.querySelector("#task-due").value = addDays(currentEvent().event_date, Number(e.target.value || 0)); });
  document.querySelector("#task-due")?.addEventListener("change", () => { document.querySelector("#task-days").dataset.manualDue = "true"; });
  document.querySelector("#task-form").addEventListener("submit", saveTaskForm);
  document.querySelector("#task-file")?.addEventListener("change", attachFile);
  document.querySelector("#drawer-submit")?.addEventListener("click", async () => { if (task) await submitForApproval(task.id); closeDrawer(); render(); });
  document.querySelector("#approve-task-drawer")?.addEventListener("click", async () => {
    try { await updateTask(task.id, { status: STATUS[4] }); closeDrawer(); render(); toast("המשימה אושרה"); }
    catch (error) { toast(`אישור המשימה נכשל: ${error.message}`); }
  });
  document.querySelector("#return-task-drawer")?.addEventListener("click", async () => { await returnTask(task); });
  document.querySelector("#delete-task")?.addEventListener("click", async () => { if (confirm("למחוק את המשימה?")) { await deleteTask(task.id); closeDrawer(); render(); } });
  document.querySelector("#overlay-root").addEventListener("click", async e => {
    const button = e.target.closest("[data-remove-attachment]"); if (!button || !task) return;
    task.attachments.splice(Number(button.dataset.removeAttachment), 1); await persistTask(task); renderTaskDrawer(); render();
  });
}
function renderTaskVendorOptions(categoryId, selectedId, showAll) {
  const matches = state.vendors.filter(vendor => showAll || vendor.category_id === categoryId || vendor.id === selectedId).sort((a, b) => a.name.localeCompare(b.name, "he"));
  const option = vendor => `<option value="${esc(vendor.id)}" ${vendor.id === selectedId ? "selected" : ""}>${esc(vendor.name)}${vendor.phone ? ` · ${esc(vendor.phone)}` : ""}</option>`;
  const sameCategory = matches.filter(vendor => vendor.category_id === categoryId || vendor.id === selectedId);
  const otherCategory = matches.filter(vendor => vendor.category_id !== categoryId && vendor.id !== selectedId);
  return `<option value="">ללא ספק משויך</option>${sameCategory.map(option).join("")}${otherCategory.length ? `<optgroup label="ספקים מתחומים אחרים">${otherCategory.map(option).join("")}</optgroup>` : ""}`;
}
function productionBookData(event = currentEvent()) {
  const tasks = state.tasks.filter(task => task.event_id === event.id).sort((a, b) => String(a.due_date || "").localeCompare(String(b.due_date || "")));
  const vendorMap = new Map(tasks.map(task => vendorById(task.vendor_id)).filter(Boolean).map(vendor => [vendor.id, vendor]));
  const vendors = [...vendorMap.values()].sort((a, b) => a.name.localeCompare(b.name, "he"));
  const eventDate = event.event_date ? new Intl.DateTimeFormat("he-IL", { dateStyle: "long", timeStyle: "short" }).format(new Date(event.event_date)) : "—";
  return { event, tasks, vendors, eventDate, progress: progress(event) };
}
function productionBookHtml(data) {
  const { event, tasks, vendors, eventDate } = data;
  const contacts = vendors.length ? `<table><thead><tr><th>שם ספק</th><th>תחום</th><th>טלפון</th><th>דוא״ל</th></tr></thead><tbody>${vendors.map(vendor => `<tr><td>${esc(vendor.name)}${vendor.contact_person ? `<br><small>${esc(vendor.contact_person)}</small>` : ""}</td><td>${esc(categoryName(vendor.category_id))}</td><td dir="ltr">${esc(vendor.phone || "—")}</td><td dir="ltr">${esc(vendor.email || "—")}</td></tr>`).join("")}</tbody></table>` : `<p class="report-empty">לא שויכו ספקים למשימות באירוע.</p>`;
  const taskRows = tasks.map(task => {
    const vendor = vendorById(task.vendor_id);
    const files = (task.attachments || []).map(file => file.name).filter(Boolean).join(", ");
    return `<tr><td>${esc(task.title)}${task.description ? `<br><small>${esc(task.description)}</small>` : ""}</td><td>${esc(categoryName(task.category_id))}</td><td>${fmtDate(task.due_date)}</td><td>${esc(task.status)}</td><td>${vendor ? esc(vendor.name) : "—"}</td><td>${esc(task.notes || "—")}</td><td>${esc(files || "ללא קבצים")}</td></tr>`;
  }).join("");
  const lessons = [
    event.general_lessons ? `<div class="report-lesson"><strong>לקחים כלליים</strong><p>${esc(event.general_lessons)}</p></div>` : "",
    ...tasks.filter(task => task.lessons).map(task => `<div class="report-lesson"><strong>${esc(task.title)}</strong><p>${esc(task.lessons)}</p></div>`)
  ].filter(Boolean).join("");
  return `<div class="production-report" dir="rtl" lang="he">
    <header class="report-header"><h1>תיק הפקה · ${esc(event.name)}</h1><p>נוצר בתאריך ${esc(new Intl.DateTimeFormat("he-IL", { dateStyle: "long" }).format(new Date()))}</p></header>
    <section><h2>פרטי האירוע</h2><table class="report-details"><tbody>
      <tr><th>שם האירוע</th><td>${esc(event.name)}</td><th>תאריך ושעה</th><td>${esc(eventDate)}</td></tr>
      <tr><th>מיקום</th><td>${esc(event.location || "—")}</td><th>משתתפים משוערים</th><td>${Number(event.expected_participants || 0).toLocaleString("he-IL")}</td></tr>
      <tr><th>עובד/ת מוביל/ה</th><td>${esc(eventLeadName(event))}</td><th>התקדמות</th><td>${data.progress}%</td></tr>
    </tbody></table></section>
    <section><h2>ספקים ואנשי קשר לאירוע</h2>${contacts}</section>
    <section><h2>משימות וסטטוסים</h2><table><thead><tr><th>משימה</th><th>קטגוריה</th><th>דד־ליין</th><th>סטטוס</th><th>ספק משויך</th><th>הערות</th><th>קבצים / אישורים</th></tr></thead><tbody>${taskRows || `<tr><td colspan="7">אין משימות באירוע.</td></tr>`}</tbody></table></section>
    ${lessons ? `<section><h2>מסקנות ולקחים</h2>${lessons}</section>` : ""}
  </div>`;
}
function exportProductionBookPdf() {
  const data = productionBookData();
  const report = document.createElement("section");
  report.id = "print-report";
  report.innerHTML = productionBookHtml(data);
  document.body.append(report);
  const cleanup = () => report.remove();
  window.addEventListener("afterprint", cleanup, { once: true });
  window.print();
}
let xlsxLoading;
async function loadXlsxLibrary() {
  if (window.XLSX) return window.XLSX;
  if (!xlsxLoading) xlsxLoading = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
    script.onload = () => window.XLSX ? resolve(window.XLSX) : reject(new Error("ספריית Excel נטענה ללא ממשק XLSX"));
    script.onerror = () => reject(new Error("לא ניתן לטעון את ספריית Excel. בדקו חיבור לאינטרנט ונסו שוב."));
    document.head.append(script);
  }).catch(error => { xlsxLoading = null; throw error; });
  return xlsxLoading;
}
async function exportProductionBookXlsx() {
  try {
    const XLSX = await loadXlsxLibrary(), data = productionBookData();
    const workbook = XLSX.utils.book_new();
    const addSheet = (name, rows, widths) => {
      const sheet = XLSX.utils.aoa_to_sheet(rows);
      sheet["!cols"] = widths.map(width => ({ wch: width }));
      sheet["!views"] = [{ rightToLeft: true }];
      XLSX.utils.book_append_sheet(workbook, sheet, name);
    };
    addSheet("פרטי אירוע", [
      ["פרט", "ערך"], ["שם האירוע", data.event.name], ["תאריך ושעה", data.eventDate],
      ["מיקום", data.event.location || "—"], ["משתתפים משוערים", Number(data.event.expected_participants || 0)],
      ["עובד/ת מוביל/ה", eventLeadName(data.event)], ["התקדמות", `${data.progress}%`]
    ], [24, 50]);
    addSheet("ספקים", [["שם ספק", "איש קשר", "תחום", "טלפון", "דוא״ל"], ...data.vendors.map(vendor => [vendor.name, vendor.contact_person || "", categoryName(vendor.category_id), vendor.phone || "", vendor.email || ""])], [30, 24, 34, 20, 32]);
    addSheet("משימות", [["שם משימה", "קטגוריה", "דד־ליין", "סטטוס", "ספק משויך", "הערות", "קבצים / אישורים"], ...data.tasks.map(task => [task.title, categoryName(task.category_id), fmtDate(task.due_date), task.status, vendorById(task.vendor_id)?.name || "", task.notes || "", (task.attachments || []).map(file => file.name).filter(Boolean).join(", ") || "ללא קבצים"])], [38, 34, 18, 24, 28, 42, 40]);
    addSheet("מסקנות ולקחים", [["רמה", "משימה", "מסקנה"], ...(data.event.general_lessons ? [["אירוע", data.event.name, data.event.general_lessons]] : []), ...data.tasks.filter(task => task.lessons).map(task => ["משימה", task.title, task.lessons])], [18, 38, 70]);
    const filename = `תיק-הפקה-${data.event.name}`.replace(/[\\/:*?"<>|]/g, "-");
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  } catch (error) {
    console.error("Production book Excel export failed", error);
    toast(`ייצוא Excel נכשל: ${error.message}`);
  }
}
function closeDrawer() { state.drawerTaskId = null; state.pendingAttachments = []; state.taskDraft = null; document.querySelector("#overlay-root")?.remove(); }
async function attachFile(event) {
  const file = event.target.files?.[0]; if (!file) return;
  if (file.size > 5 * 1024 * 1024) { toast("גודל הקובץ המרבי הוא 5MB"); event.target.value = ""; return; }
  try {
    let url, attachmentPath;
    if (!state.demo) {
      attachmentPath = `${currentEvent().id}/${uid()}-${file.name.replace(/[^\w.-]/g, "_")}`;
      const { error } = await supabase.storage.from("task-attachments").upload(attachmentPath, file, { upsert: false });
      if (error) throw error;
      const { data, error: signedError } = await supabase.storage.from("task-attachments").createSignedUrl(attachmentPath, 3600);
      if (signedError) throw signedError;
      url = data.signedUrl;
    } else {
      url = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
    }
    const form = document.querySelector("#task-form"), task = state.tasks.find(t => t.id === form.dataset.id);
    const attachment = { name: file.name, url, ...(attachmentPath ? { path: attachmentPath } : {}) };
    if (!task) state.pendingAttachments = [...(state.pendingAttachments || []), attachment];
    else { task.attachments = [...(task.attachments || []), attachment]; await persistTask(task); }
    renderTaskDrawer(); render();
  } catch (error) { console.error(error); toast(`העלאת הקובץ נכשלה: ${error.message}`); }
}
async function saveTaskForm(event) {
  event.preventDefault();
  const form = event.currentTarget, values = Object.fromEntries(new FormData(form));
  const existing = state.tasks.find(t => t.id === form.dataset.id), category = state.categories.find(c => c.id === values.category_id);
  const days = Number(values.days_before_event || 0);
  const task = { ...(existing || {}), id: existing?.id || uid(), event_id: currentEvent().id, title: values.title.trim(), description: values.description.trim(), notes: values.notes.trim(), lessons: isManager() ? values.lessons.trim() : existing?.lessons || "", category_id: values.category_id, vendor_id: values.vendor_id || null, assignee_id: values.assignee_id, priority: values.priority, status: isManager() ? values.status : (existing?.status === STATUS[3] ? STATUS[0] : values.status || STATUS[0]), days_before_event: days, due_date: values.due_date || addDays(currentEvent().event_date, days), due_date_override: form.querySelector("#task-due").dataset.manualDue === "true" ? true : existing?.due_date_override || false, manager_feedback: existing?.manager_feedback || "", attachments: [...(existing?.attachments || []), ...(state.pendingAttachments || [])], feedback_history: existing?.feedback_history || [] };
  if (category && !values.days_before_event && !existing) task.days_before_event = category.default_days_before;
  try { await persistTask(task); state.pendingAttachments = []; closeDrawer(); render(); toast(existing ? "המשימה עודכנה" : "המשימה נוספה"); }
  catch (error) { toast(`שמירת המשימה נכשלה: ${error.message}`); }
}
async function submitForApproval(id) {
  const task = state.tasks.find(t => t.id === id); if (!task) return;
  try {
    await updateTask(id, { status: STATUS[2] });
    if (!state.demo && supabase) {
      const { error } = await supabase.functions.invoke("approval-email", { body: { task_id: id, action: "submitted" } });
      if (error) { console.error("Approval email could not be sent", error); toast("המשימה נשלחה לאישור, אך שליחת המייל נכשלה"); return; }
    }
    toast("המשימה נשלחה לאישור מנהלת");
  } catch (error) { toast(`שליחה לאישור נכשלה: ${error.message}`); }
}
async function returnTask(task) {
  const feedback = prompt("מה נדרש לתקן? יש להזין הערה לעובד/ת:");
  if (!feedback?.trim()) { if (feedback !== null) toast("נדרשת הערה כדי להחזיר משימה לתיקון"); return; }
  const item = { text: feedback.trim(), created_at: new Date().toISOString(), author: state.user.full_name };
  try {
    await updateTask(task.id, { status: STATUS[3], manager_feedback: item.text, feedback_history: [...(task.feedback_history || []), item] });
    closeDrawer(); render();
    if (!state.demo) {
      const { error } = await supabase.functions.invoke("approval-email", { body: { task_id: task.id, action: "returned" } });
      if (error) { console.error("Revision email could not be sent", error); toast("המשימה הוחזרה לתיקון, אך שליחת המייל לעובד נכשלה"); return; }
    }
    toast("המשימה הוחזרה לתיקון");
  } catch (error) { toast(`החזרת המשימה נכשלה: ${error.message}`); }
}
async function persistTask(task) {
  if (state.demo) {
    const i = state.tasks.findIndex(t => t.id === task.id); if (i < 0) state.tasks.push(task); else state.tasks[i] = task;
    saveDemo(); return;
  }
  const row = { ...task }; delete row.category; delete row.assignee; delete row.feedback_history;
  const { error } = await supabase.from("tasks").upsert(row); if (error) throw error;
  await loadRemoteData();
}
async function persistVendor(vendor) {
  if (state.demo) {
    const index = state.vendors.findIndex(item => item.id === vendor.id);
    if (index < 0) state.vendors.push(vendor); else state.vendors[index] = vendor;
    saveDemo(); return;
  }
  const exists = state.vendors.some(item => item.id === vendor.id);
  const query = exists
    ? supabase.from("vendors").update(vendor).eq("id", vendor.id)
    : supabase.from("vendors").insert(vendor);
  const { error } = await query;
  if (error) throw error;
  const index = state.vendors.findIndex(item => item.id === vendor.id);
  if (index < 0) state.vendors.push(vendor); else state.vendors[index] = vendor;
}
async function updateTask(id, changes) {
  const task = state.tasks.find(t => t.id === id); if (!task) return;
  await persistTask({ ...task, ...changes });
}
async function deleteTask(id) {
  if (state.demo) { state.tasks = state.tasks.filter(t => t.id !== id); saveDemo(); return; }
  const { error } = await supabase.from("tasks").delete().eq("id", id); if (error) throw error;
  state.tasks = state.tasks.filter(t => t.id !== id);
}
function openEventModal(source = null, options = {}) {
  const cloning = Boolean(options.clone), editing = Boolean(options.edit);
  const defaultLeadId = state.user.role === "user" ? state.user.id : source?.event_lead_id || state.profiles.find(p => p.role !== "manager")?.id;
  const event = source ? { ...source, event_lead_id: editing ? source.event_lead_id : defaultLeadId } : { name: "", event_date: "", location: "", expected_participants: "", event_manager_id: isManager() ? state.user.id : state.profiles.find(p => p.role === "manager")?.id, event_lead_id: defaultLeadId, general_notes: "", general_lessons: "", created_by: state.user.id };
  drawOverlay(`<section class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h2>${cloning ? "שכפול אירוע" : editing ? "עריכת פרטי אירוע" : "יצירת אירוע חדש"}</h2><button class="button icon" id="close-modal">×</button></div>
    ${!cloning && !editing ? `<div class="field" style="margin-bottom:14px"><label for="event-template">התחלה</label><select class="control" id="event-template"><option value="empty">אירוע ריק</option><option value="standard">תבנית אירוע סטנדרטית עם משימות בסיס</option></select></div>` : cloning ? `<div class="notice">המשימות והאחראים יועתקו. הסטטוסים והקבצים יאותחלו, ותאריכי היעד יחושבו מחדש.</div>` : ""}
    <form id="event-form"><div class="form-grid"><div class="field full"><label>שם האירוע *</label><input class="control" name="name" required value="${cloning ? `${esc(event.name)} — עותק` : esc(event.name)}" /></div>
      <div class="field"><label>תאריך ושעה *</label><input class="control" type="datetime-local" name="event_date" required value="${event.event_date ? esc(String(event.event_date).slice(0, 16)) : ""}" /></div>
      <div class="field"><label>מיקום</label><input class="control" name="location" value="${esc(event.location || "")}" /></div>
      <div class="field"><label>משתתפים משוערים</label><input class="control" type="number" min="0" name="expected_participants" value="${esc(event.expected_participants || "")}" /></div>
      <div class="field"><label>מנהל/ת לאישור משימות</label><select class="control" name="event_manager_id">${state.profiles.filter(p => p.role === "manager").map(p => `<option value="${esc(p.id)}" ${p.id === event.event_manager_id ? "selected" : ""}>${esc(p.full_name)}</option>`).join("")}</select></div>
      <div class="field"><label>עובד/ת מוביל/ה</label><select class="control" name="event_lead_id" required>${state.profiles.filter(p => p.role !== "manager").map(p => `<option value="${esc(p.id)}" ${p.id === event.event_lead_id ? "selected" : ""}>${esc(p.full_name)}</option>`).join("")}</select></div>
      <div class="field full"><label>הערות כלליות</label><textarea class="control" name="general_notes">${esc(cloning ? "" : event.general_notes || "")}</textarea></div></div>
      <div class="modal-actions"><button type="button" class="button" id="cancel-modal">ביטול</button><button class="button primary">${cloning ? "שכפול אירוע" : "יצירת אירוע"}</button></div></form></section>`);
  document.querySelector("#close-modal").addEventListener("click", () => document.querySelector("#overlay-root").remove());
  document.querySelector("#cancel-modal").addEventListener("click", () => document.querySelector("#overlay-root").remove());
  document.querySelector("#event-form").addEventListener("submit", async e => {
    e.preventDefault(); const values = Object.fromEntries(new FormData(e.currentTarget));
    const newEvent = { id: uid(), name: values.name.trim(), event_date: values.event_date, location: values.location, expected_participants: Number(values.expected_participants || 0), event_manager_id: values.event_manager_id, event_lead_id: values.event_lead_id, created_by: editing ? source.created_by : state.user.id, general_notes: values.general_notes, general_lessons: editing ? source.general_lessons || "" : "", status: "פעיל" };
    try {
      if (editing) {
        newEvent.id = source.id; newEvent.status = source.status;
        await persistEvent(newEvent, true);
        document.querySelector("#overlay-root")?.remove(); render(); toast("פרטי האירוע עודכנו"); return;
      }
      await persistEvent(newEvent);
      if (cloning) {
        const clones = state.tasks.filter(t => t.event_id === source.id).map(t => ({ ...t, id: uid(), event_id: newEvent.id, assignee_id: t.assignee_id === source.event_lead_id ? newEvent.event_lead_id : t.assignee_id, notes: "", status: STATUS[0], attachments: [], feedback_history: [], manager_feedback: "", due_date_override: false, due_date: addDays(newEvent.event_date, t.days_before_event) }));
        for (const clone of clones) await persistTask(clone);
      } else if (document.querySelector("#event-template")?.value === "standard") {
        for (const [title, categoryIndex, priority] of templateTasks) {
          const category = state.categories[categoryIndex];
          await persistTask({ id: uid(), event_id: newEvent.id, title, description: "", notes: "", lessons: "", category_id: category.id, assignee_id: newEvent.event_lead_id, priority, days_before_event: category.default_days_before, due_date: addDays(newEvent.event_date, category.default_days_before), due_date_override: false, status: STATUS[0], manager_feedback: "", attachments: [], feedback_history: [] });
        }
      }
      state.selectedEventId = newEvent.id; state.page = "event"; document.querySelector("#overlay-root")?.remove(); render(); toast(cloning ? "האירוע שוכפל בהצלחה" : "האירוע נוצר בהצלחה");
    } catch (error) { toast(`יצירת האירוע נכשלה: ${error.message}`); }
  });
}
async function persistEvent(event, update = false) {
  if (state.demo) {
    const index = state.events.findIndex(item => item.id === event.id);
    if (index >= 0) state.events[index] = event; else state.events.push(event);
    if (update) {
      state.tasks = state.tasks.map(task => task.event_id === event.id && !task.due_date_override ? { ...task, due_date: addDays(event.event_date, task.days_before_event) } : task);
    }
    saveDemo(); return;
  }
  const query = update ? supabase.from("events").update(event).eq("id", event.id) : supabase.from("events").insert(event);
  const { error } = await query; if (error) throw error;
  const index = state.events.findIndex(item => item.id === event.id);
  if (index >= 0) state.events[index] = event; else state.events.push(event);
  if (update) await loadRemoteData();
}
function renderCategoryModal() {
  drawOverlay(`<section class="modal" role="dialog" aria-modal="true" style="width:min(650px,100%)"><div class="modal-head"><h2>הגדרות קטגוריות וזמנים</h2><button class="button icon" id="close-modal">×</button></div>
    <div class="notice">שינוי ברירת מחדל משפיע על משימות חדשות. ניתן לערוך את מספר הימים בכל משימה בנפרד.</div>
    <form id="categories-form">${state.categories.map(c => `<div class="category-row" data-category="${esc(c.id)}"><input class="control cat-name" value="${esc(c.name)}" aria-label="שם הקטגוריה" /><input class="control cat-days" type="number" min="0" value="${Number(c.default_days_before)}" aria-label="ימים לפני האירוע" /><input class="control cat-color" type="color" value="${/^#[0-9a-f]{6}$/i.test(c.color || "") ? c.color : "#635bdb"}" aria-label="צבע" /><button class="button icon danger remove-category" type="button" title="הסרת קטגוריה">×</button></div>`).join("")}
      <button class="button small" type="button" id="add-category">＋ הוספת קטגוריה</button><div class="modal-actions"><button type="button" class="button" id="cancel-modal">ביטול</button><button class="button primary">שמירה</button></div></form></section>`);
  document.querySelector("#close-modal").addEventListener("click", () => document.querySelector("#overlay-root").remove());
  document.querySelector("#cancel-modal").addEventListener("click", () => document.querySelector("#overlay-root").remove());
  document.querySelector("#add-category").addEventListener("click", () => {
    const row = document.createElement("div"); row.className = "category-row"; row.dataset.category = "";
    row.innerHTML = `<input class="control cat-name" placeholder="שם קטגוריה" /><input class="control cat-days" type="number" min="0" value="1" /><input class="control cat-color" type="color" value="#635bdb" /><button class="button icon danger remove-category" type="button">×</button>`;
    document.querySelector("#add-category").before(row);
  });
  document.querySelector("#categories-form").addEventListener("click", e => {
    const button = e.target.closest(".remove-category"); if (!button) return;
    const row = button.closest(".category-row");
    if (state.tasks.some(t => t.category_id === row.dataset.category)) { toast("אי אפשר להסיר קטגוריה המשויכת למשימות"); return; }
    row.remove();
  });
  document.querySelector("#categories-form").addEventListener("submit", async e => {
    e.preventDefault();
    try {
      const updated = [...e.currentTarget.querySelectorAll(".category-row")].map(row => ({ id: row.dataset.category || uid(), name: row.querySelector(".cat-name").value.trim(), default_days_before: Number(row.querySelector(".cat-days").value), color: row.querySelector(".cat-color").value })).filter(c => c.name);
      if (!state.demo) {
        const { error } = await supabase.from("category_defaults").upsert(updated); if (error) throw error;
        const removed = state.categories.filter(c => !updated.some(u => u.id === c.id));
        if (removed.length) { const { error: deleteError } = await supabase.from("category_defaults").delete().in("id", removed.map(c => c.id)); if (deleteError) throw deleteError; }
      }
      state.categories = updated; if (state.demo) saveDemo();
      document.querySelector("#overlay-root").remove(); render(); toast("הקטגוריות עודכנו");
    } catch (error) { toast(`שמירת הקטגוריות נכשלה: ${error.message}`); }
  });
}
async function loadRemoteData() {
  const [profiles, events, categories, tasks, vendors] = await Promise.all([
    supabase.from("profiles").select("id,full_name,role,email"),
    supabase.from("events").select("*").order("event_date"),
    supabase.from("category_defaults").select("*").order("name"),
    supabase.from("tasks").select("*"),
    supabase.from("vendors").select("*").order("name")
  ]);
  for (const result of [profiles, events, categories, tasks, vendors]) if (result.error) throw result.error;
  state.profiles = profiles.data; state.events = events.data;
  state.vendors = vendors.data;
  state.categories = categories.data.sort((a, b) => {
    const aIndex = DEFAULT_CATEGORIES.findIndex(category => category.name === a.name);
    const bIndex = DEFAULT_CATEGORIES.findIndex(category => category.name === b.name);
    return (aIndex < 0 ? DEFAULT_CATEGORIES.length : aIndex) - (bIndex < 0 ? DEFAULT_CATEGORIES.length : bIndex);
  });
  state.tasks = await Promise.all(tasks.data.map(async t => {
    const attachments = await Promise.all((t.attachments || []).map(async file => {
      if (!file.path) return file;
      const { data, error } = await supabase.storage.from("task-attachments").createSignedUrl(file.path, 3600);
      if (error) { console.error("Could not sign attachment URL", error); return { ...file, url: "" }; }
      return { ...file, url: data.signedUrl };
    }));
    return { ...t, attachments, feedback_history: t.feedback_history || [] };
  }));
  if (!state.selectedEventId || !state.events.some(e => e.id === state.selectedEventId)) state.selectedEventId = state.events[0]?.id || "";
}
async function initialize() {
  const config = window.APP_CONFIG || {};
  if (config.supabaseUrl && config.supabaseAnonKey) {
    state.demo = false;
    try {
      const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
      supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);
      const { data: { session } } = await supabase.auth.getSession();
      if (session) await loadAuthenticatedUser(session.user);
      supabase.auth.onAuthStateChange((_event, sessionNow) => {
        if (sessionNow) setTimeout(() => void loadAuthenticatedUser(sessionNow.user), 0);
        else { state.user = null; state.page = "dashboard"; render(); }
      });
    } catch (error) {
      console.error("Could not initialize Supabase", error);
      state.notice = `לא ניתן להתחבר ל-Supabase: ${error.message}`;
      state.setupRequired = true;
    }
  } else {
    state.demo = false;
    state.setupRequired = true;
    state.notice = "פרטי Supabase חסרים. הגדר אותם ב-config.js להפעלת עבודה צוותית.";
  }
  render();
}
async function loadAuthenticatedUser(authUser) {
  try {
    const { data: profile, error } = await supabase.from("profiles").select("id,full_name,role,email").eq("id", authUser.id).single();
    if (error) throw error;
    state.user = profile; await loadRemoteData(); render();
    if (!state.realtime) {
      state.realtime = supabase.channel("event-planner-live")
        .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => scheduleRefresh())
        .on("postgres_changes", { event: "*", schema: "public", table: "events" }, () => scheduleRefresh())
        .on("postgres_changes", { event: "*", schema: "public", table: "vendors" }, () => scheduleRefresh())
        .on("postgres_changes", { event: "*", schema: "public", table: "category_defaults" }, () => scheduleRefresh())
        .subscribe();
    }
  } catch (error) {
    console.error("Could not load team workspace", error);
    state.user = null; renderLogin(`לא ניתן לטעון פרופיל משתמש: ${error.message}`);
  }
}
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(async () => {
    try { await loadRemoteData(); render(); }
    catch (error) { console.error("Real-time refresh failed", error); toast(`עדכון הנתונים נכשל: ${error.message}`); }
  }, 250);
}
initialize();
