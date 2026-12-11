const SUPABASE_URL = "https://lhrdwgrhzmeumtzywhqq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_cpZwwPc4HuhuxjIchTRlhA_-jVxe_ev";
const TEAM5_STATE_ROW_ID = "main_workspace";

const USER_ALIAS_TO_EMAIL = {
  admin: "admin@team5.local",
  asilva: "asilva@team5.local",
  lvelasquez: "lvelasquez@team5.local",
  "david.zapata": "david.zapata@team5.local",
  "valery.z": "valery.z@team5.local",
  gcarmonat: "gcarmonat@team5.local"
};

const supabaseClient =
  window.supabase && typeof window.supabase.createClient === "function"
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
    : null;

function isSupabaseConfigured() {
  return Boolean(
    supabaseClient &&
      SUPABASE_URL &&
      SUPABASE_PUBLISHABLE_KEY &&
      SUPABASE_PUBLISHABLE_KEY !== "PEGA_AQUI_TU_CLAVE_PUBLICABLE"
  );
}

function resolveEmailFromAlias(rawUser) {
  const clean = String(rawUser || "").trim().toLowerCase();
  if (!clean) return "";
  if (clean.includes("@")) return clean;
  if (USER_ALIAS_TO_EMAIL[clean]) return USER_ALIAS_TO_EMAIL[clean];
  const member = (typeof state !== "undefined" && Array.isArray(state.members))
    ? state.members.find((m) => String(m.username || "").trim().toLowerCase() === clean)
    : null;
  return member ? `${clean}@team5.local` : "";
}

function resolveMemberFromSession(session) {
  const email = String(session?.user?.email || "").trim().toLowerCase();
  if (!email) return null;

  const matchedByEmail = (state.members || []).find(
    (m) => String(m.email || "").trim().toLowerCase() === email
  );
  if (matchedByEmail) return matchedByEmail;

  const mappedAlias = Object.entries(USER_ALIAS_TO_EMAIL).find(
    ([, mapped]) => String(mapped || "").trim().toLowerCase() === email
  )?.[0];

  const alias = mappedAlias || email.split("@")[0] || "";
  const matchedByUser = (state.members || []).find(
    (m) => String(m.username || "").trim().toLowerCase() === alias.toLowerCase()
  );
  if (matchedByUser) return matchedByUser;

  const role = alias === "admin" ? "programador" : alias === "asilva" ? "lider" : "miembro";
  return {
    id: `u-supa-${alias || "user"}`,
    name: alias ? alias.toUpperCase() : email,
    position: role === "programador" ? "Programador / Administrador del Sistema" : role === "lider" ? "Líder de Proyecto" : "PROYECT",
    username: alias || email,
    email,
    access: role,
    assignedProjectIds: ["ALL"],
    lastActiveAt: new Date().toISOString()
  };
}

async function syncStateToCloud(snapshot) {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: new Error("Clave publicable de Supabase no configurada.") };
  }

  const { data: sessionData } = await supabaseClient.auth.getSession();
  if (!sessionData?.session) {
    return { ok: false, error: new Error("Sesión no iniciada en Supabase.") };
  }

  const payload = {
    activeProjectId: snapshot.activeProjectId ?? null,
    projectMinimized: Boolean(snapshot.projectMinimized),
    noticesMinimized: Boolean(snapshot.noticesMinimized),
    remindersMinimized: Boolean(snapshot.remindersMinimized),
    editProjectOpen: Boolean(snapshot.editProjectOpen),
    catalogOpen: Boolean(snapshot.catalogOpen),
    takeOffOpen: Boolean(snapshot.takeOffOpen),
    entryModalOpen: Boolean(snapshot.entryModalOpen),
    inactivityThresholdHours: Number(snapshot.inactivityThresholdHours) || 24,
    productions: Array.isArray(snapshot.productions) ? snapshot.productions : [],
    projects: Array.isArray(snapshot.projects) ? snapshot.projects : [],
    lessons: Array.isArray(snapshot.lessons) ? snapshot.lessons : [],
    members: Array.isArray(snapshot.members) ? snapshot.members : [],
    chat: Array.isArray(snapshot.chat) ? snapshot.chat : [],
    activityLog: Array.isArray(snapshot.activityLog) ? snapshot.activityLog : []
  };

  const { error } = await supabaseClient
    .from("team5_state")
    .upsert(
      {
        id: TEAM5_STATE_ROW_ID,
        payload,
        updated_at: new Date().toISOString()
      },
      { onConflict: "id" }
    );

  if (error) return { ok: false, error };
  return { ok: true, error: null };
}

async function loadStateFromCloud() {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: new Error("Clave publicable de Supabase no configurada.") };
  }

  const { data, error } = await supabaseClient
    .from("team5_state")
    .select("payload, updated_at")
    .eq("id", TEAM5_STATE_ROW_ID)
    .single();

  if (error || !data || !data.payload || typeof data.payload !== "object") {
    return { ok: false, error: error || new Error("No se encontró payload en team5_state.") };
  }

  const defaults = cloneDefaultState();
  const p = data.payload;
  const currentSessionUserId = state.currentUserId;

  state = {
    ...defaults,
    ...p,
    currentUserId: currentSessionUserId,
    productions: Array.isArray(p.productions) && p.productions.length > 0 ? p.productions : defaults.productions,
    projects: Array.isArray(p.projects) && p.projects.length > 0 ? p.projects : defaults.projects,
    lessons: Array.isArray(p.lessons) ? p.lessons : defaults.lessons,
    members: Array.isArray(p.members) && p.members.length > 0 ? p.members : defaults.members,
    chat: Array.isArray(p.chat) ? p.chat : defaults.chat,
    activityLog: Array.isArray(p.activityLog) ? p.activityLog : []
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar error de cuota local
  }

  return { ok: true, error: null };
}

const STORAGE_KEY = "team5_workspace_v23";

const DEFAULT_COVER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="55%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#0ea5e9"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="400" fill="url(#g)"/>
      <text x="60" y="195" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="48" font-weight="700">TEAM 5 — PROYECTO ACTIVO</text>
      <text x="60" y="245" fill="#cbd5e1" font-family="system-ui, sans-serif" font-size="24">Portada por defecto del espacio de trabajo</text>
    </svg>
  `);

const DEFAULT_TASKS = [
  "Definir alcance y objetivos del proyecto",
  "Repartir actividades iniciales",
  "Revisión de avances con el equipo",
  "Entrega y validación final"
];

const DEFAULT_PRODUCTIONS = [
  {
    id: "prod-1",
    name: "1401 BRICKELL SANTANDER",
    orderNo: "PED-1401",
    offerNo: "OFE-1401",
    weeks: "S10 - S18"
  }
];

function cloneDefaultState() {
  return {
    currentUserId: null,
    activeProjectId: null,
    projectMinimized: false,
    noticesMinimized: false,
    remindersMinimized: false,
    editProjectOpen: false,
    catalogOpen: true,
    takeOffOpen: true,
    entryModalOpen: false,
    inactivityThresholdHours: 24,
    productions: DEFAULT_PRODUCTIONS.map((p) => ({ ...p })),
    projects: [
      {
        id: "proj-1",
        name: "Santander Tower Podium Lv 2",
        desc: "Control de módulos, fachadas, dimensiones, vidrios y cantidades del Take Off.",
        cover: DEFAULT_COVER,
        tasks: DEFAULT_TASKS.map((title, idx) => ({
          id: `t-init-${idx}`,
          title,
          assignee: null,
          assignedBy: null,
          dueDate: "",
          done: false
        })),
        takeOff: []
      }
    ],
    lessons: [
      {
        id: "l-1",
        title: "Guardado manual con botón Guardar",
        note: "Ingresa información, edita actividades o carga Take Off y presiona Guardar para confirmar los cambios."
      }
    ],
    members: [
      {
        id: "u-prog",
        name: "Programador (Tú)",
        position: "Programador / Administrador del Sistema",
        username: "admin",
                access: "programador",
        assignedProjectIds: ["ALL"],
        lastActiveAt: null
      },
      {
        id: "u-lider1",
        name: "ALDAIR SILVA",
        position: "Líder de Proyecto",
        username: "asilva",
                access: "lider",
        assignedProjectIds: ["ALL"],
        lastActiveAt: null
      },
      {
        id: "u-miembro1",
        name: "LUIS VELASQUEZ",
        position: "PROYECT",
        username: "lvelasquez",
                access: "miembro",
        assignedProjectIds: ["ALL"],
        lastActiveAt: null
      },
      {
        id: "u-miembro2",
        name: "DAVID ZAPATA",
        position: "PROYECT",
        username: "david.zapata",
                access: "miembro",
        assignedProjectIds: ["ALL"],
        lastActiveAt: null
      },
      {
        id: "u-miembro3",
        name: "valery zabarain",
        position: "PROYECT",
        username: "valery.z",
                access: "miembro",
        assignedProjectIds: ["ALL"],
        lastActiveAt: null
      },
      {
        id: "u-miembro4",
        name: "George Carmona",
        position: "PROYECT",
        username: "gcarmonat",
                access: "miembro",
        assignedProjectIds: ["ALL"],
        lastActiveAt: null
      }
    ],
    chat: [
      {
        id: "c-1",
        sender: "Sistema",
        text: "¡Bienvenidos al espacio de trabajo del Team 5!"
      }
    ],
    activityLog: []
  };
}

let loadedWorkbook = null;
let hasUnsavedChanges = false;
const notifiedReminderKeys = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.projects) || parsed.projects.length === 0) {
      return cloneDefaultState();
    }
    if (!Array.isArray(parsed.members) || parsed.members.length === 0) {
      parsed.members = cloneDefaultState().members;
    }
    if (!Array.isArray(parsed.activityLog)) {
      parsed.activityLog = [];
    }
    if (!Array.isArray(parsed.productions) || parsed.productions.length === 0) {
      parsed.productions = DEFAULT_PRODUCTIONS.map((p) => ({ ...p }));
    }
    if (!Number.isFinite(Number(parsed.inactivityThresholdHours)) || Number(parsed.inactivityThresholdHours) < 1) {
      parsed.inactivityThresholdHours = 24;
    }
    return parsed;
  } catch {
    return cloneDefaultState();
  }
}

let state = loadState();

function saveState({ markSaved = true } = {}) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (markSaved) {
      hasUnsavedChanges = false;
      renderSaveIndicator();
    }
    syncStateToCloud(state).then(({ ok, error }) => {
      if (!ok && error) {
        console.warn("Sincronización diferida con Supabase:", error.message);
      }
    });
    return true;
  } catch {
    alert("Aviso: el volumen de datos supera el límite de almacenamiento local; algunos cambios podrían no persistir al recargar.");
    return false;
  }
}

function markDirty() {
  hasUnsavedChanges = true;
  renderSaveIndicator();
}

function renderSaveIndicator() {
  const badge = document.getElementById("saveStatusBadge");
  const btn = document.getElementById("saveAllBtn");
  if (!badge || !btn) return;

  if (hasUnsavedChanges) {
    badge.textContent = "Cambios sin guardar";
    badge.className = "save-status unsaved";
    btn.classList.add("needs-save");
  } else {
    badge.textContent = "Todo guardado";
    badge.className = "save-status saved";
    btn.classList.remove("needs-save");
  }
}

document.getElementById("saveAllBtn")?.addEventListener("click", async () => {
  const btn = document.getElementById("saveAllBtn");
  if (btn) btn.disabled = true;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Continuar con sincronización en la nube
  }

  const cloudResult = await syncStateToCloud(state);
  if (btn) btn.disabled = false;

  hasUnsavedChanges = false;
  renderSaveIndicator();

  if (cloudResult.ok) {
    alert("Cambios guardados y sincronizados en Supabase.");
  } else {
    alert("Cambios guardados localmente. Verifica tu clave publicable y sesión de Supabase para sincronizar en la nube.");
  }
});

window.addEventListener("beforeunload", (e) => {
  if (hasUnsavedChanges) {
    e.preventDefault();
    e.returnValue = "";
  }
});

function getCurrentUser() {
  return state.members.find((m) => m.id === state.currentUserId) || null;
}

function touchUserActivity(user) {
  if (!user) return;
  user.lastActiveAt = new Date().toISOString();
}

function getAssignableMembersForProject(project) {
  const candidates = state.members.filter((m) => m.access !== "programador");
  if (!project) return candidates;
  const projectMembers = candidates.filter((m) => {
    const assigned = Array.isArray(m.assignedProjectIds) ? m.assignedProjectIds : [];
    return assigned.includes("ALL") || assigned.includes(project.id);
  });
  return projectMembers.length > 0 ? projectMembers : candidates;
}

function recordAction(actionText, customActor = null) {
  if (!Array.isArray(state.activityLog)) {
    state.activityLog = [];
  }
  const user = getCurrentUser();
  if (user && !customActor) {
    touchUserActivity(user);
  }
  const actorName = customActor || (user ? user.name : "Sistema");
  const nowIso = new Date().toISOString();

  state.activityLog.unshift({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    actor: actorName,
    actorRole: user?.access || "sistema",
    text: actionText,
    time: new Date().toLocaleString(),
    timestamp: nowIso,
    unread: true
  });
  state.activityLog = state.activityLog.slice(0, 150);
}

// RECORDATORIOS DE ENTREGA: 1 DÍA (<= 24H) Y 3 HORAS (<= 3H) ANTES
function parseDueDateMs(dueDateStr) {
  if (!dueDateStr) return null;
  const trimmed = String(dueDateStr).trim();
  // Si viene solo YYYY-MM-DD, asumimos 17:00 hora local
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T17:00:00` : trimmed;
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
}

function formatDueDateDisplay(dueDateStr) {
  const ms = parseDueDateMs(dueDateStr);
  if (!ms) return dueDateStr;
  return new Date(ms).toLocaleString();
}

function getDeadlineAlertLevel(task, nowMs = Date.now()) {
  if (!task || task.done || !task.assignee || !task.dueDate) return null;
  const dueMs = parseDueDateMs(task.dueDate);
  if (!dueMs) return null;

  const diffMs = dueMs - nowMs;
  if (diffMs <= 0) {
    return { code: "OVERDUE", label: "Vencida", hoursLeft: 0 };
  }

  const threeHoursMs = 3 * 60 * 60 * 1000;
  const oneDayMs = 24 * 60 * 60 * 1000;

  if (diffMs <= threeHoursMs) {
    const minsLeft = Math.max(1, Math.ceil(diffMs / (1000 * 60)));
    return { code: "3H", label: "A 3 horas o menos de cumplirse", minsLeft };
  }

  if (diffMs <= oneDayMs) {
    const hoursLeft = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
    return { code: "1D", label: "A 1 día (24h o menos) de cumplirse", hoursLeft };
  }

  return null;
}

function collectAllDeadlineAlerts(nowMs = Date.now()) {
  const alerts = [];
  (state.projects || []).forEach((proj) => {
    (proj.tasks || []).forEach((task) => {
      const level = getDeadlineAlertLevel(task, nowMs);
      if (level && (level.code === "1D" || level.code === "3H")) {
        alerts.push({
          projectId: proj.id,
          projectName: proj.name,
          taskId: task.id,
          taskTitle: task.title,
          assignee: task.assignee,
          dueDate: task.dueDate,
          dueFormatted: formatDueDateDisplay(task.dueDate),
          ...level
        });
      }
    });
  });
  return alerts;
}

function renderMyDeadlineReminders() {
  const cardEl = document.getElementById("myDeadlineRemindersCard");
  const listEl = document.getElementById("myDeadlineRemindersList");
  const badgeEl = document.getElementById("myRemindersCountBadge");
  const bodyEl = document.getElementById("myDeadlineRemindersBody");
  const toggleBtn = document.getElementById("toggleRemindersCollapseBtn");
  if (!cardEl || !listEl || !badgeEl) return;

  const user = getCurrentUser();
  if (!user) {
    cardEl.classList.add("hidden");
    return;
  }

  const allAlerts = collectAllDeadlineAlerts();
  const mine =
    user.access === "programador"
      ? allAlerts
      : allAlerts.filter((a) => String(a.assignee || "").trim().toLowerCase() === String(user.name || "").trim().toLowerCase());

  if (mine.length === 0) {
    cardEl.classList.add("hidden");
    return;
  }

  cardEl.classList.remove("hidden");
  badgeEl.textContent = String(mine.length);
  if (bodyEl) {
    bodyEl.classList.toggle("hidden", Boolean(state.remindersMinimized));
  }
  if (toggleBtn) {
    toggleBtn.textContent = state.remindersMinimized ? "Expandir" : "Minimizar";
  }

  listEl.innerHTML = mine
    .map((a) => {
      const timeDetail =
        a.code === "3H"
          ? `Faltan aprox. ${a.minsLeft} min (3h o menos)`
          : `Faltan aprox. ${a.hoursLeft}h (1 día o menos)`;
      return `
        <div class="task-item" style="margin-top:0;">
          <div>
            <div>
              <strong>${escapeHtml(a.taskTitle)}</strong>
              <span class="badge wip">${escapeHtml(a.label)}</span>
            </div>
            <div class="muted" style="font-size:0.82rem; margin-top:0.2rem;">
              Proyecto: <strong>${escapeHtml(a.projectName)}</strong> · Responsable: <strong>${escapeHtml(a.assignee)}</strong> · Entrega: <strong>${escapeHtml(a.dueFormatted)}</strong> (${escapeHtml(timeDetail)})
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

document.getElementById("toggleRemindersCollapseBtn")?.addEventListener("click", () => {
  state.remindersMinimized = !state.remindersMinimized;
  renderMyDeadlineReminders();
});

function checkDeadlineNotifications() {
  const alerts = collectAllDeadlineAlerts();
  let added = false;

  alerts.forEach((a) => {
    const key = `${a.taskId}__${a.dueDate}__${a.code}`;
    if (notifiedReminderKeys.has(key)) return;
    notifiedReminderKeys.add(key);

    const frase =
      a.code === "3H"
        ? `Aviso de 3 horas: la actividad "${a.taskTitle}" asignada a ${a.assignee} vence el ${a.dueFormatted} en "${a.projectName}"`
        : `Aviso de 1 día: la actividad "${a.taskTitle}" asignada a ${a.assignee} vence el ${a.dueFormatted} en "${a.projectName}"`;

    recordAction(frase, "Recordatorio Automático");
    added = true;
  });

  if (added) {
    renderMyDeadlineReminders();
    renderActivityLog();
    renderLeaderAlertsTab();
  } else {
    renderMyDeadlineReminders();
  }
}

// Minimizar / expandir tarjeta de Avisos del Equipo
document.getElementById("toggleNoticesCollapseBtn")?.addEventListener("click", () => {
  state.noticesMinimized = !state.noticesMinimized;
  renderNoticesCollapse();
});

function renderNoticesCollapse() {
  const bodyEl = document.getElementById("noticesBody");
  const btn = document.getElementById("toggleNoticesCollapseBtn");
  if (!bodyEl || !btn) return;
  bodyEl.classList.toggle("hidden", Boolean(state.noticesMinimized));
  btn.textContent = state.noticesMinimized ? "Expandir" : "Minimizar";
}

// PANEL LATERAL DE PRODUCCIONES (PRODUCCIÓN, PEDIDO, OFERTA, SEMANAS)
document.getElementById("addProductionForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  const isLeader = user?.access === "lider" || user?.access === "programador";
  if (!isLeader) return;

  const name = (document.getElementById("prodNameInput")?.value || "").trim();
  const orderNo = (document.getElementById("prodOrderInput")?.value || "").trim();
  const offerNo = (document.getElementById("prodOfferInput")?.value || "").trim();
  const weeks = (document.getElementById("prodWeeksInput")?.value || "").trim();

  if (!name || !orderNo || !offerNo || !weeks) return;

  if (!Array.isArray(state.productions)) state.productions = [];
  state.productions.push({
    id: `prod-${Date.now()}`,
    name,
    orderNo,
    offerNo,
    weeks
  });

  recordAction(`agregó la producción "${name}" (Pedido: ${orderNo}, Oferta: ${offerNo}, Semanas: ${weeks})`);
  e.target.reset();
  markDirty();
  renderAll();
});

function renderSidePanels(project) {
  const tbody = document.getElementById("productionsSidebarBody");
  const summaryBox = document.getElementById("rightSideSummary");
  const activityBox = document.getElementById("rightSideActivity");
  if (!tbody || !summaryBox || !activityBox) return;

  const user = getCurrentUser();
  const isLeader = user?.access === "lider" || user?.access === "programador";
  const prods = Array.isArray(state.productions) ? state.productions : [];

  if (prods.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${isLeader ? 5 : 4}" class="muted" style="text-align:center;">Sin producciones</td></tr>`;
  } else {
    tbody.innerHTML = prods
      .map(
        (p) => `
        <tr>
          <td><strong>${escapeHtml(p.name)}</strong></td>
          <td>${escapeHtml(p.orderNo)}</td>
          <td>${escapeHtml(p.offerNo)}</td>
          <td class="num"><strong>${escapeHtml(p.weeks)}</strong></td>
          ${
            isLeader
              ? `<td><button type="button" class="btn small" data-del-prod="${escapeAttr(p.id)}" title="Quitar">×</button></td>`
              : ""
          }
        </tr>
      `
      )
      .join("");

    tbody.querySelectorAll("[data-del-prod]")?.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.dataset.delProd;
        const target = state.productions.find((x) => x.id === pid);
        if (!target) return;
        state.productions = state.productions.filter((x) => x.id !== pid);
        recordAction(`quitó la producción "${target.name}"`);
        markDirty();
        renderAll();
      });
    });
  }

  const stats = getTaskStats(project?.tasks || []);
  const takeOffRows = Array.isArray(project?.takeOff) ? project.takeOff.length : 0;

  summaryBox.innerHTML = `
    <div class="right-stat-box">
      <span class="muted">Producciones listadas</span>
      <strong>${prods.length}</strong>
    </div>
    <div class="right-stat-box">
      <span class="muted">Actividades cumplidas</span>
      <strong>${stats.doneCount} / ${stats.total}</strong>
    </div>
    <div class="right-stat-box">
      <span class="muted">Filas de Take Off</span>
      <strong>${takeOffRows}</strong>
    </div>
  `;

  const logs = (Array.isArray(state.activityLog) ? state.activityLog : []).slice(0, 6);
  activityBox.innerHTML = logs.length
    ? logs
        .map(
          (l) => `
        <div class="right-activity-item">
          <strong>${escapeHtml(l.actor)}:</strong> ${escapeHtml(l.text)}
          <div class="muted" style="font-size:0.72rem; margin-top:0.15rem;">${escapeHtml(l.time)}</div>
        </div>
      `
        )
        .join("")
    : `<div class="muted" style="font-size:0.82rem;">Sin movimientos recientes.</div>`;
}

function renderActivityLog() {
  const listEl = document.getElementById("activityLogList");
  const badgeEl = document.getElementById("unreadNoticesBadge");
  if (!listEl || !badgeEl) return;

  const logs = Array.isArray(state.activityLog) ? state.activityLog : [];
  const unreadCount = logs.filter((item) => item.unread).length;

  badgeEl.textContent = `${unreadCount} ${unreadCount === 1 ? "nuevo" : "nuevos"}`;
  badgeEl.classList.toggle("done", unreadCount === 0);
  badgeEl.classList.toggle("wip", unreadCount > 0);

  if (logs.length === 0) {
    listEl.innerHTML = `<div class="muted" style="padding:0.4rem 0;">Aún no hay movimientos registrados del equipo.</div>`;
    return;
  }

  listEl.innerHTML = logs
    .map(
      (item) => `
      <div class="activity-log-item ${item.unread ? "unread" : ""}">
        <div>
          <strong>${escapeHtml(item.actor)}</strong>: ${escapeHtml(item.text)}
        </div>
        <span class="muted" style="font-size:0.78rem;">${escapeHtml(item.time)}</span>
      </div>
    `
    )
    .join("");
}

document.getElementById("markNoticesReadBtn")?.addEventListener("click", () => {
  state.activityLog = (state.activityLog || []).map((item) => ({ ...item, unread: false }));
  markDirty();
  renderActivityLog();
  renderLeaderAlertsTab();
});

// PESTAÑA ALERTAS LÍDER (VENCIMIENTOS + CAMBIOS + INACTIVIDAD)
function getLatestMemberActivityTimestamp(member) {
  let latest = member.lastActiveAt ? Date.parse(member.lastActiveAt) : 0;
  if (Number.isNaN(latest)) latest = 0;

  const logs = Array.isArray(state.activityLog) ? state.activityLog : [];
  logs.forEach((entry) => {
    if (entry.actor === member.name) {
      const t = entry.timestamp ? Date.parse(entry.timestamp) : 0;
      if (!Number.isNaN(t) && t > latest) {
        latest = t;
      }
    }
  });

  return latest || null;
}

function renderLeaderAlertsTab() {
  const deadlinesBox = document.getElementById("upcomingDeadlinesList");
  const inactiveBox = document.getElementById("inactiveMembersList");
  const changesBox = document.getElementById("leaderChangesList");
  const hoursInput = document.getElementById("inactivityHoursInput");
  if (!inactiveBox || !changesBox) return;

  if (deadlinesBox) {
    const alerts = collectAllDeadlineAlerts();
    if (alerts.length === 0) {
      deadlinesBox.innerHTML = `<div class="muted">No hay actividades asignadas a 1 día o 3 horas de cumplirse.</div>`;
    } else {
      deadlinesBox.innerHTML = alerts
        .map(
          (a) => `
          <div class="task-item" style="margin-top:0;">
            <div>
              <div>
                <strong>${escapeHtml(a.taskTitle)}</strong>
                <span class="badge wip">${escapeHtml(a.label)}</span>
              </div>
              <div class="muted" style="font-size:0.82rem; margin-top:0.2rem;">
                Responsable: <strong>${escapeHtml(a.assignee)}</strong> · Proyecto: <strong>${escapeHtml(a.projectName)}</strong> · Entrega: <strong>${escapeHtml(a.dueFormatted)}</strong>
              </div>
            </div>
          </div>
        `
        )
        .join("");
    }
  }

  const thresholdHours = Math.max(1, Number(state.inactivityThresholdHours) || 24);
  if (hoursInput && document.activeElement !== hoursInput) {
    hoursInput.value = String(thresholdHours);
  }

  const now = Date.now();
  const thresholdMs = thresholdHours * 60 * 60 * 1000;

  const monitoredMembers = state.members.filter((m) => m.access !== "programador");

  if (monitoredMembers.length === 0) {
    inactiveBox.innerHTML = `<div class="muted">No hay líderes o integrantes registrados.</div>`;
  } else {
    inactiveBox.innerHTML = monitoredMembers
      .map((m) => {
        const lastTs = getLatestMemberActivityTimestamp(m);
        let statusBadge = `<span class="badge wip">Sin actividad registrada</span>`;
        let detailText = "Aún no ha realizado cambios ni movimientos en el sistema.";

        if (lastTs) {
          const elapsedMs = Math.max(0, now - lastTs);
          const elapsedHours = Math.floor(elapsedMs / (1000 * 60 * 60));
          const elapsedMins = Math.floor((elapsedMs % (1000 * 60 * 60)) / (1000 * 60));

          if (elapsedMs >= thresholdMs) {
            statusBadge = `<span class="badge wip">Inactivo (${elapsedHours}h ${elapsedMins}m)</span>`;
            detailText = `Último movimiento: ${new Date(lastTs).toLocaleString()} (supera el umbral de ${thresholdHours}h).`;
          } else {
            statusBadge = `<span class="badge done">Activo</span>`;
            detailText = `Último movimiento: ${new Date(lastTs).toLocaleString()} (hace ${elapsedHours}h ${elapsedMins}m).`;
          }
        }

        return `
          <div class="task-item" style="margin-top:0;">
            <div>
              <div>
                <strong>${escapeHtml(m.name)}</strong>
                <span class="muted">· ${escapeHtml(m.position || formatRoleLabel(m.access))}</span>
                ${statusBadge}
              </div>
              <div class="muted" style="font-size:0.82rem; margin-top:0.2rem;">${escapeHtml(detailText)}</div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  const logs = Array.isArray(state.activityLog) ? state.activityLog : [];
  if (logs.length === 0) {
    changesBox.innerHTML = `<div class="muted">No hay cambios registrados todavía.</div>`;
  } else {
    changesBox.innerHTML = logs
      .map(
        (item) => `
        <div class="activity-log-item ${item.unread ? "unread" : ""}">
          <div>
            <strong>${escapeHtml(item.actor)}</strong>: ${escapeHtml(item.text)}
          </div>
          <span class="muted" style="font-size:0.78rem;">${escapeHtml(item.time)}</span>
        </div>
      `
      )
      .join("");
  }
}

document.getElementById("inactivityHoursInput")?.addEventListener("change", (e) => {
  const val = Math.max(1, Number(e.target.value) || 24);
  state.inactivityThresholdHours = val;
  markDirty();
  renderLeaderAlertsTab();
  renderSaveIndicator();
});

document.getElementById("refreshAlertsBtn")?.addEventListener("click", () => {
  checkDeadlineNotifications();
  renderLeaderAlertsTab();
});

// EXPORTAR / IMPORTAR DATOS (.JSON)
document.getElementById("exportDataBtn")?.addEventListener("click", () => {
  const payload = {
    exportedAt: new Date().toISOString(),
    inactivityThresholdHours: state.inactivityThresholdHours || 24,
    productions: state.productions || [],
    projects: state.projects,
    lessons: state.lessons,
    members: state.members,
    chat: state.chat,
    activityLog: state.activityLog || []
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "team5-datos.json";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importDataFile")?.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const imported = JSON.parse(text);

    if (!Array.isArray(imported.projects) || !Array.isArray(imported.members)) {
      alert("El archivo JSON no tiene una estructura válida de TEAM 5.");
      return;
    }

    state.inactivityThresholdHours =
      Number.isFinite(Number(imported.inactivityThresholdHours)) && Number(imported.inactivityThresholdHours) >= 1
        ? Number(imported.inactivityThresholdHours)
        : 24;
    state.productions =
      Array.isArray(imported.productions) && imported.productions.length > 0
        ? imported.productions
        : DEFAULT_PRODUCTIONS.map((p) => ({ ...p }));
    state.projects = imported.projects;
    state.lessons = Array.isArray(imported.lessons) ? imported.lessons : state.lessons;
    state.members = imported.members;
    state.chat = Array.isArray(imported.chat) ? imported.chat : state.chat;
    state.activityLog = Array.isArray(imported.activityLog) ? imported.activityLog : [];

    saveState({ markSaved: true });
    renderAll();
    alert("Datos importados y guardados correctamente.");
  } catch {
    alert("No se pudo leer el archivo JSON.");
  } finally {
    e.target.value = "";
  }
});

function getAllowedProjects(user) {
  if (!user) return [];
  if (user.access === "programador" || (Array.isArray(user.assignedProjectIds) && user.assignedProjectIds.includes("ALL"))) {
    return state.projects;
  }
  const allowedIds = Array.isArray(user.assignedProjectIds) ? user.assignedProjectIds : [];
  return state.projects.filter((p) => allowedIds.includes(p.id));
}

function getSelectedProject(user) {
  if (!state.activeProjectId) return null;
  const allowed = getAllowedProjects(user);
  return allowed.find((p) => p.id === state.activeProjectId) || null;
}

function renderTaskAssigneeOptions() {
  const select = document.getElementById("taskAssigneeSelect");
  if (!select) return;

  const user = getCurrentUser();
  const project = getSelectedProject(user);
  const currentVal = select.value;
  const candidates = getAssignableMembersForProject(project);

  select.innerHTML =
    `<option value="">Responsable (sin asignar aún)</option>` +
    candidates
      .map(
        (m) =>
          `<option value="${escapeAttr(m.name)}">${escapeHtml(m.name)} — ${escapeHtml(m.position || formatRoleLabel(m.access))}</option>`
      )
      .join("");

  if (currentVal && [...select.options].some((o) => o.value === currentVal)) {
    select.value = currentVal;
  }
}

// LOGIN Y LOGOUT CON SUPABASE AUTH
document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const userInput = (document.getElementById("loginUser")?.value || "").trim().toLowerCase();
  const passInput = (document.getElementById("loginPass")?.value || "").trim();
  const errEl = document.getElementById("loginError");
  if (errEl) errEl.textContent = "";

  if (!isSupabaseConfigured()) {
    const msg = "Configura primero tu clave publicable de Supabase en SUPABASE_PUBLISHABLE_KEY dentro de script.js.";
    if (errEl) errEl.textContent = msg;
    alert(msg);
    return;
  }

  const email = resolveEmailFromAlias(userInput);
  if (!email) {
    const msg = "Usuario no reconocido en el mapeo del equipo.";
    if (errEl) errEl.textContent = msg;
    alert(msg);
    return;
  }

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password: passInput
  });

  if (error || !data?.session) {
    const msg = "Usuario o contraseña incorrectos.";
    if (errEl) errEl.textContent = msg;
    alert(msg);
    return;
  }

  await loadStateFromCloud();
  const found = resolveMemberFromSession(data.session);
  if (found && !(state.members || []).some((m) => m.id === found.id)) {
    state.members.push(found);
  }

  state.currentUserId = found ? found.id : null;
  state.activeProjectId = null;
  state.projectMinimized = false;
  state.editProjectOpen = false;
  state.catalogOpen = true;
  if (found) touchUserActivity(found);

  if (found && found.access !== "programador") {
    recordAction(`inició sesión (${formatRoleLabel(found.access)})`);
  }

  document.getElementById("loginForm").reset();
  saveState({ markSaved: true });
  renderAll();
});

document.getElementById("logoutBtn")?.addEventListener("click", async () => {
  if (hasUnsavedChanges) {
    const go = confirm("Tienes cambios sin guardar. ¿Deseas cerrar sesión de todas formas?");
    if (!go) return;
  }
  if (supabaseClient) {
    await supabaseClient.auth.signOut();
  }
  state.currentUserId = null;
  state.activeProjectId = null;
  saveState({ markSaved: true });
  renderAll();
});

function renderAuthScreen() {
  const loginScreen = document.getElementById("loginScreen");
  const appShell = document.getElementById("appShell");
  const user = getCurrentUser();

  if (!user) {
    loginScreen?.classList.remove("hidden");
    appShell?.classList.add("hidden");
    return false;
  }

  loginScreen?.classList.add("hidden");
  appShell?.classList.remove("hidden");

  const nameEl = document.getElementById("sessionUserName");
  const metaEl = document.getElementById("sessionUserMeta");
  if (nameEl) nameEl.textContent = user.name;
  if (metaEl) metaEl.textContent = `${user.position || "Sin puesto"} · Rol: ${formatRoleLabel(user.access)}`;

  const chatSenderInput = document.getElementById("chatSender");
  if (chatSenderInput && !chatSenderInput.value) {
    chatSenderInput.value = user.name;
  }

  return true;
}

function formatRoleLabel(role) {
  if (role === "programador") return "Programador";
  if (role === "lider") return "Líder";
  return "Integrante";
}

function fileToCompressedDataUrl(file, maxWidth = 1000, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Navegación
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetSec = btn.dataset.section;
    const sectionEl = document.getElementById(`sec-${targetSec}`);
    if (!sectionEl || sectionEl.classList.contains("hidden")) return;

    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));

    btn.classList.add("active");
    sectionEl.classList.add("active");
  });
});

// Ver / ocultar catálogo de proyectos
document.getElementById("toggleProjectsCatalogBtn")?.addEventListener("click", () => {
  state.catalogOpen = !state.catalogOpen;
  renderProjectsOverview();
});

// Minimizar / restaurar proyecto desplegado
document.getElementById("minimizeProjectBtn")?.addEventListener("click", () => {
  state.projectMinimized = !state.projectMinimized;
  renderMinimizeState();
});

function renderMinimizeState() {
  const bodyEl = document.getElementById("selectedProjectBody");
  const minBtn = document.getElementById("minimizeProjectBtn");
  if (!bodyEl || !minBtn) return;

  bodyEl.classList.toggle("hidden", Boolean(state.projectMinimized));
  minBtn.textContent = state.projectMinimized ? "Expandir" : "Minimizar";
}

// Abrir / cerrar formulario de edición del proyecto
document.getElementById("toggleEditProjectBtn")?.addEventListener("click", () => {
  const user = getCurrentUser();
  const project = getSelectedProject(user);
  if (!project) return;

  state.editProjectOpen = !state.editProjectOpen;
  state.projectMinimized = false;

  renderMinimizeState();
  renderEditProjectForm(project);
  renderRoleVisibility();

  if (state.editProjectOpen) {
    const nameInput = document.getElementById("editProjectName");
    nameInput?.focus();
    nameInput?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
});

function renderEditProjectForm(project) {
  const form = document.getElementById("editProjectForm");
  if (!form || !project) return;

  const user = getCurrentUser();
  const isLeader = user?.access === "lider" || user?.access === "programador";

  form.classList.toggle("hidden", !state.editProjectOpen || !isLeader);

  const nameInput = document.getElementById("editProjectName");
  const descInput = document.getElementById("editProjectDesc");
  const urlInput = document.getElementById("editProjectCoverUrl");
  const fileInput = document.getElementById("editProjectCoverFile");

  if (nameInput) nameInput.value = project.name || "";
  if (descInput) descInput.value = project.desc || "";
  if (urlInput) {
    urlInput.value = project.cover && !project.cover.startsWith("data:") ? project.cover : "";
  }
  if (fileInput) fileInput.value = "";
}

document.getElementById("editProjectForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  const project = getSelectedProject(user);
  if (!project) return;

  const newName = (document.getElementById("editProjectName")?.value || "").trim();
  const newDesc = (document.getElementById("editProjectDesc")?.value || "").trim();
  const newUrl = (document.getElementById("editProjectCoverUrl")?.value || "").trim();
  const fileInput = document.getElementById("editProjectCoverFile");

  if (!newName) return;

  project.name = newName;
  project.desc = newDesc || "Sin descripción adicional.";

  if (fileInput?.files && fileInput.files[0]) {
    try {
      project.cover = await fileToCompressedDataUrl(fileInput.files[0]);
    } catch {
      alert("No se pudo procesar la nueva imagen; se mantuvo la portada anterior.");
    }
  } else if (newUrl) {
    project.cover = newUrl;
  }

  recordAction(`editó el proyecto "${project.name}"`);
  state.editProjectOpen = false;
  markDirty();
  renderAll();
});

// Cerrar detalle desplegado
document.getElementById("collapseProjectBtn")?.addEventListener("click", () => {
  state.activeProjectId = null;
  state.projectMinimized = false;
  state.editProjectOpen = false;
  state.entryModalOpen = false;
  renderProjectsOverview();
  renderSelectedProjectWorkspace();
});

// Mostrar / ocultar Take Off y panel de ingreso
const takeOffPanel = document.getElementById("takeOffPanel");
const entryModal = document.getElementById("ingresarTakeOffModal");

document.getElementById("openIngresarTakeOffBtn")?.addEventListener("click", () => {
  state.projectMinimized = false;
  state.entryModalOpen = true;
  state.takeOffOpen = true;
  renderMinimizeState();
  renderTakeOffVisibility();
  entryModal?.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

document.getElementById("closeIngresarTakeOffBtn")?.addEventListener("click", () => {
  state.entryModalOpen = false;
  renderTakeOffVisibility();
});

document.getElementById("toggleTakeOffBtn")?.addEventListener("click", () => {
  state.takeOffOpen = !state.takeOffOpen;
  renderTakeOffVisibility();
});

document.getElementById("closeTakeOffBtn")?.addEventListener("click", () => {
  state.takeOffOpen = false;
  renderTakeOffVisibility();
});

function renderTakeOffVisibility() {
  takeOffPanel?.classList.toggle("hidden", !state.takeOffOpen);
  entryModal?.classList.toggle("hidden", !state.entryModalOpen);
}

// Leer archivo Excel (.xlsx / .xls) con SheetJS
document.getElementById("takeOffExcelFile")?.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  const statusEl = document.getElementById("excelFileStatus");
  const sheetSelect = document.getElementById("excelSheetSelect");

  if (!file) return;

  if (typeof XLSX === "undefined") {
    alert("No se cargó la librería de Excel (XLSX). Revisa tu conexión a internet o descarga xlsx.full.min.js en la carpeta team5.");
    return;
  }

  try {
    const buffer = await file.arrayBuffer();
    loadedWorkbook = XLSX.read(buffer, { type: "array" });

    if (sheetSelect) {
      sheetSelect.innerHTML = loadedWorkbook.SheetNames
        .map((name) => `<option value="${escapeAttr(name)}">${escapeHtml(name)}</option>`)
        .join("");
      sheetSelect.classList.remove("hidden");
    }

    if (statusEl) {
      statusEl.textContent = `Archivo cargado: "${file.name}" (${loadedWorkbook.SheetNames.length} hoja(s)). Selecciona la hoja y haz clic en "Cargar y Visualizar Excel".`;
    }
  } catch {
    loadedWorkbook = null;
    sheetSelect?.classList.add("hidden");
    if (statusEl) {
      statusEl.textContent = "No se pudo leer el archivo Excel. Verifica que sea un .xlsx o .xls válido.";
    }
  }
});

function extractRowsFromWorkbook(workbook, sheetName) {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return [];

  const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
  if (!Array.isArray(matrix) || matrix.length === 0) return [];

  let headerRowIndex = -1;
  for (let r = 0; r < Math.min(matrix.length, 30); r++) {
    const lowerCells = matrix[r].map((c) => String(c || "").trim().toLowerCase());
    if (lowerCells.includes("mark") && (lowerCells.includes("level") || lowerCells.includes("facade") || lowerCells.includes("item"))) {
      headerRowIndex = r;
      break;
    }
  }

  const headers = headerRowIndex >= 0
    ? matrix[headerRowIndex].map((c) => String(c || "").trim().toLowerCase())
    : [];

  const findCol = (predicates, fallback) => {
    const idx = headers.findIndex((h) => predicates.some((p) => h === p || h.includes(p)));
    return idx >= 0 ? idx : fallback;
  };

  const colMap = {
    mark: findCol(["mark"], 0),
    sist: findCol(["sist", "sistema"], 1),
    level: findCol(["level", "nivel"], 2),
    facade: findCol(["facade", "fachada"], 3),
    lites: findCol(["lites"], 4),
    conf: findCol(["conf"], 5),
    item: findCol(["item"], 7),
    moduleName: findCol(["nombre modulo", "nombre módulo", "modulo", "módulo"], 8),
    width: findCol(["width", "ancho"], 9),
    height: findCol(["height", "alto"], 10),
    glassTag: findCol(["glass tag", "glass_tag", "tag"], 24),
    qty: findCol(["qty", "cantidad", "cant"], 25)
  };

  const startRow = headerRowIndex >= 0 ? headerRowIndex + 1 : 0;
  const rows = [];

  for (let r = startRow; r < matrix.length; r++) {
    const row = matrix[r];
    if (!Array.isArray(row)) continue;

    const getVal = (idx) => (idx >= 0 && idx < row.length ? String(row[idx] ?? "").trim() : "");

    const mark = getVal(colMap.mark);
    const sist = getVal(colMap.sist);
    const level = getVal(colMap.level);
    const facade = getVal(colMap.facade);
    const lites = getVal(colMap.lites);
    const conf = getVal(colMap.conf);
    const item = getVal(colMap.item);
    const moduleName = getVal(colMap.moduleName);
    const width = getVal(colMap.width);
    const height = getVal(colMap.height);
    const glassTag = getVal(colMap.glassTag);
    const rawQty = getVal(colMap.qty);

    if (!mark && !moduleName && !item) continue;

    const qtyNum = Number(rawQty.replace(",", "."));

    rows.push({
      id: `to-${Date.now()}-${r}-${Math.random().toString(36).slice(2, 6)}`,
      mark,
      sist,
      level,
      facade,
      lites,
      conf,
      item,
      moduleName,
      width,
      height,
      glassTag,
      qty: Number.isNaN(qtyNum) ? 0 : qtyNum,
      status: "Pendiente"
    });
  }

  return rows;
}

document.getElementById("processTakeOffBtn")?.addEventListener("click", () => {
  const user = getCurrentUser();
  const project = getSelectedProject(user);
  if (!project) {
    alert("Primero selecciona un proyecto para desplegarlo.");
    return;
  }

  if (!loadedWorkbook) {
    alert("Primero selecciona un archivo Excel (.xlsx o .xls).");
    return;
  }

  const sheetSelect = document.getElementById("excelSheetSelect");
  const sheetName = sheetSelect?.value || loadedWorkbook.SheetNames[0];
  const replaceChk = document.getElementById("replaceTakeOffChk");

  const newRows = extractRowsFromWorkbook(loadedWorkbook, sheetName);
  if (newRows.length === 0) {
    alert("No encontré filas de Take Off en la hoja seleccionada. Revisa que tenga columnas como MARK, LEVEL, FACADE o ITEM.");
    return;
  }

  if (!Array.isArray(project.takeOff)) project.takeOff = [];

  if (replaceChk?.checked) {
    project.takeOff = newRows;
  } else {
    project.takeOff.push(...newRows);
  }

  recordAction(`cargó ${newRows.length} filas de Take Off (${sheetName}) en "${project.name}"`);
  state.entryModalOpen = false;
  state.takeOffOpen = true;

  markDirty();
  renderAll();
  alert(`Se cargaron ${newRows.length} filas. Presiona "Guardar" para confirmar.`);
});

document.getElementById("clearTakeOffDataBtn")?.addEventListener("click", () => {
  const user = getCurrentUser();
  const project = getSelectedProject(user);
  if (!project) return;
  if (confirm("¿Seguro que deseas vaciar todas las filas del Take Off de este proyecto?")) {
    project.takeOff = [];
    recordAction(`vació la tabla de Take Off de "${project.name}"`);
    markDirty();
    renderAll();
  }
});

// BASE DE DATOS DE INTEGRANTES, PUESTOS Y PROYECTOS (PROGRAMADOR)
document.getElementById("dbMemberForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user || user.access !== "programador") return;

  const name = (document.getElementById("dbName")?.value || "").trim();
  const position = (document.getElementById("dbPosition")?.value || "").trim();
  const username = (document.getElementById("dbUsername")?.value || "").trim();
  const password = (document.getElementById("dbPassword")?.value || "").trim();
  const access = document.getElementById("dbAccessRole")?.value || "miembro";

  if (!name || !position || !username || !password) return;

  const exists = state.members.some(
    (m) => String(m.username || "").trim().toLowerCase() === username.toLowerCase()
  );
  if (exists) {
    alert("Ese nombre de usuario ya existe en la base de datos.");
    return;
  }

  const defaultProj = state.projects[0] ? [state.projects[0].id] : [];

  state.members.push({
    id: `u-${Date.now()}`,
    name,
    position,
    username,
    password,
    access,
    assignedProjectIds: defaultProj,
    lastActiveAt: null
  });

  recordAction(`registró a ${name} (${formatRoleLabel(access)}) en la base de datos`);
  e.target.reset();
  markDirty();
  renderAll();
});

function renderPermissionsTab() {
  const select = document.getElementById("permMemberSelect");
  const accessSelect = document.getElementById("permAccessSelect");
  const checksBox = document.getElementById("projectAssignmentChecks");
  const dbBody = document.getElementById("dbMembersBody");
  const summary = document.getElementById("permissionsSummary");
  if (!select || !accessSelect || !checksBox || !dbBody || !summary) return;

  const editableMembers = state.members.filter((m) => m.access !== "programador");
  const currentId = select.value && editableMembers.some((m) => m.id === select.value)
    ? select.value
    : editableMembers[0]?.id || "";

  select.innerHTML = editableMembers.length
    ? editableMembers
        .map(
          (m) =>
            `<option value="${m.id}" ${m.id === currentId ? "selected" : ""}>${escapeHtml(m.name)} — ${escapeHtml(m.position || "")} (${formatRoleLabel(m.access)})</option>`
        )
        .join("")
    : `<option value="">No hay líderes o integrantes registrados aún</option>`;

  const selectedMember = editableMembers.find((m) => m.id === select.value) || editableMembers[0] || null;
  if (selectedMember) {
    accessSelect.value = selectedMember.access || "miembro";
  }

  const assigned = Array.isArray(selectedMember?.assignedProjectIds) ? selectedMember.assignedProjectIds : [];

  checksBox.innerHTML = state.projects
    .map((p) => {
      const checked = assigned.includes(p.id) || assigned.includes("ALL");
      return `
        <label class="assign-chip">
          <input type="checkbox" class="proj-assign-cb" value="${escapeAttr(p.id)}" ${checked ? "checked" : ""} />
          <span>${escapeHtml(p.name)}</span>
        </label>
      `;
    })
    .join("");

  dbBody.innerHTML = state.members
    .map((m) => {
      const projNames =
        m.access === "programador" || (Array.isArray(m.assignedProjectIds) && m.assignedProjectIds.includes("ALL"))
          ? "Todos los proyectos"
          : (m.assignedProjectIds || [])
              .map((pid) => state.projects.find((p) => p.id === pid)?.name)
              .filter(Boolean)
              .join(", ") || "Ninguno";

      const deleteBtn =
        m.access !== "programador"
          ? `<button type="button" class="btn small" data-del-user="${m.id}">Eliminar</button>`
          : `<span class="muted">Admin</span>`;

      return `
        <tr>
          <td><strong>${escapeHtml(m.name)}</strong></td>
          <td>${escapeHtml(m.position || "-")}</td>
          <td><code>${escapeHtml(m.username || "-")}</code></td>
          <td><code>••••••</code></td>
          <td><span class="badge" style="margin-left:0;">${formatRoleLabel(m.access)}</span></td>
          <td>${escapeHtml(projNames)}</td>
          <td>${deleteBtn}</td>
        </tr>
      `;
    })
    .join("");

  dbBody.querySelectorAll("[data-del-user]")?.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.delUser;
      const target = state.members.find((m) => m.id === targetId);
      if (!target) return;
      if (!confirm(`¿Quitar a "${target.name}" de la base de datos? (Recuerda presionar Guardar)`)) return;
      state.members = state.members.filter((m) => m.id !== targetId);
      recordAction(`eliminó a ${target.name} de la base de datos`);
      markDirty();
      renderAll();
    });
  });

  summary.innerHTML = state.members
    .map((m) => {
      const projNames =
        m.access === "programador" || (Array.isArray(m.assignedProjectIds) && m.assignedProjectIds.includes("ALL"))
          ? "Todos los proyectos"
          : (m.assignedProjectIds || [])
              .map((pid) => state.projects.find((p) => p.id === pid)?.name)
              .filter(Boolean)
              .join(", ") || "Sin proyectos asignados";

      return `
        <div class="card">
          <strong>${escapeHtml(m.name)}</strong>
          <p class="muted" style="margin-top:0.25rem;">Puesto: ${escapeHtml(m.position || "-")}</p>
          <p class="muted" style="margin-top:0.25rem;">Proyectos: ${escapeHtml(projNames)}</p>
          <span class="badge" style="margin-left:0; margin-top:0.5rem; display:inline-block;">
            Rol: ${formatRoleLabel(m.access)}
          </span>
        </div>
      `;
    })
    .join("");
}

document.getElementById("permMemberSelect")?.addEventListener("change", () => {
  renderPermissionsTab();
});

document.getElementById("savePermBtn")?.addEventListener("click", () => {
  const memberId = document.getElementById("permMemberSelect")?.value;
  const newAccess = document.getElementById("permAccessSelect")?.value;
  const member = state.members.find((m) => m.id === memberId);
  if (!member) return;

  const selectedProjects = [...document.querySelectorAll(".proj-assign-cb:checked")].map((cb) => cb.value);

  member.access = newAccess;
  member.assignedProjectIds = selectedProjects;

  recordAction(`actualizó rol (${formatRoleLabel(newAccess)}) y proyectos de ${member.name}`);
  markDirty();
  renderAll();
  alert(`Permisos aplicados para ${member.name}. Presiona "Guardar" para confirmar.`);
});

// Crear proyecto
document.getElementById("newProjectForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) return;

  const nameInput = document.getElementById("projectName");
  const descInput = document.getElementById("projectDesc");
  const urlInput = document.getElementById("projectCoverUrl");
  const fileInput = document.getElementById("projectCoverFile");

  const name = nameInput.value.trim();
  if (!name) return;

  let cover = DEFAULT_COVER;
  if (fileInput.files && fileInput.files[0]) {
    try {
      cover = await fileToCompressedDataUrl(fileInput.files[0]);
    } catch {
      alert("No se pudo procesar la imagen; se usará la portada por defecto.");
    }
  } else if (urlInput.value.trim()) {
    cover = urlInput.value.trim();
  }

  const newId = `proj-${Date.now()}`;
  const newProject = {
    id: newId,
    name,
    desc: descInput.value.trim() || "Sin descripción adicional.",
    cover,
    tasks: DEFAULT_TASKS.map((title, i) => ({
      id: `t-${Date.now()}-${i}`,
      title,
      assignee: null,
      assignedBy: null,
      dueDate: "",
      done: false
    })),
    takeOff: []
  };

  state.projects.push(newProject);
  state.activeProjectId = newId;
  state.projectMinimized = false;
  state.editProjectOpen = false;

  if (user.access === "lider") {
    if (!Array.isArray(user.assignedProjectIds)) user.assignedProjectIds = [];
    if (!user.assignedProjectIds.includes(newId)) {
      user.assignedProjectIds.push(newId);
    }
  }

  recordAction(`creó el proyecto "${name}"`);
  nameInput.value = "";
  descInput.value = "";
  urlInput.value = "";
  fileInput.value = "";
  markDirty();
  renderAll();
});

// Crear y asignar actividad con fecha y hora de entrega
document.getElementById("newTaskForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  const project = getSelectedProject(user);
  const titleInput = document.getElementById("taskTitle");
  const assigneeSelect = document.getElementById("taskAssigneeSelect");
  const dueDateInput = document.getElementById("taskDueDate");

  const title = titleInput.value.trim();
  const assignee = (assigneeSelect?.value || "").trim() || null;
  const dueDate = (dueDateInput?.value || "").trim();
  if (!project || !title) return;

  const canAssign = user?.access === "lider" || user?.access === "programador";

  project.tasks.push({
    id: `t-${Date.now()}`,
    title,
    assignee: canAssign ? assignee : null,
    assignedBy: canAssign && assignee ? user.name : null,
    dueDate,
    done: false
  });

  const dueText = dueDate ? ` (Entrega: ${formatDueDateDisplay(dueDate)})` : "";
  if (canAssign && assignee) {
    recordAction(`asignó la actividad "${title}" a ${assignee}${dueText} en "${project.name}"`);
  } else {
    recordAction(`creó la actividad "${title}"${dueText} en "${project.name}"`);
  }

  titleInput.value = "";
  if (assigneeSelect) assigneeSelect.value = "";
  if (dueDateInput) dueDateInput.value = "";
  markDirty();
  renderAll();
});

function getTaskStats(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  const total = list.length;
  const doneCount = list.filter((t) => Boolean(t.done)).length;
  const inProgressCount = list.filter((t) => !t.done && Boolean(t.assignee)).length;
  const pendingCount = list.filter((t) => !t.done && !t.assignee).length;
  const pct = (n) => (total > 0 ? Math.round((n / total) * 100) : 0);

  return {
    total,
    doneCount,
    inProgressCount,
    pendingCount,
    donePct: pct(doneCount),
    activePct: pct(inProgressCount),
    pendingPct: pct(pendingCount)
  };
}

function buildActivityChartHtml(tasks, compact = false) {
  const s = getTaskStats(tasks);

  return `
    <div class="activity-chart-box ${compact ? "compact" : ""}">
      <div class="activity-chart-top">
        <h3>Actividades (${s.total} total)</h3>
        <span class="badge done" style="margin-left:0;">Cumplidas: ${s.donePct}%</span>
      </div>

      <div class="stacked-bar" title="Cumplidas: ${s.doneCount} | En ejecución: ${s.inProgressCount} | Sin ejecutar: ${s.pendingCount}">
        <div class="bar-seg done" style="width:${s.donePct}%"></div>
        <div class="bar-seg active" style="width:${s.activePct}%"></div>
        <div class="bar-seg pending" style="width:${s.pendingPct}%"></div>
      </div>

      <div class="chart-legend">
        <div class="legend-item">
          <span class="legend-label"><span class="dot done"></span>Cumplidas</span>
          <strong>${s.doneCount}</strong>
        </div>
        <div class="legend-item">
          <span class="legend-label"><span class="dot active"></span>En ejecución</span>
          <strong>${s.inProgressCount}</strong>
        </div>
        <div class="legend-item">
          <span class="legend-label"><span class="dot pending"></span>Sin ejecutar</span>
          <strong>${s.pendingCount}</strong>
        </div>
      </div>
    </div>
  `;
}

// 1) Mostrar proyectos activos y su gráfica antes de desplegar todo
function renderProjectsOverview() {
  const catalogEl = document.getElementById("projectsCatalog");
  if (!catalogEl) return;

  catalogEl.classList.toggle("hidden", !state.catalogOpen);

  const user = getCurrentUser();
  const allowed = getAllowedProjects(user);

  if (allowed.length === 0) {
    catalogEl.innerHTML =
      "<div class='card'><strong>No tienes proyectos asignados todavía.</strong><p class='muted' style='margin-top:0.25rem;'>Solicita al Programador que te asigne proyectos en la pestaña Permisos.</p></div>";
    return;
  }

  catalogEl.innerHTML = allowed
    .map((p) => {
      const isSelected = p.id === state.activeProjectId;
      const takeOffCount = Array.isArray(p.takeOff) ? p.takeOff.length : 0;
      return `
        <div class="project-tile ${isSelected ? "selected" : ""}">
          <div>
            <img src="${escapeAttr(p.cover || DEFAULT_COVER)}" alt="Portada de ${escapeAttr(p.name)}" class="project-tile-cover" />
            <div class="project-tile-body">
              <div>
                <h3 style="font-size:1.05rem;">${escapeHtml(p.name)}</h3>
                <p class="muted" style="font-size:0.86rem; margin-top:0.2rem;">${escapeHtml(p.desc || "")}</p>
              </div>
              ${buildActivityChartHtml(p.tasks, true)}
            </div>
          </div>
          <div class="project-tile-footer">
            <span class="muted" style="font-size:0.82rem;">Take Off: <strong>${takeOffCount}</strong> filas</span>
            <button type="button" class="btn small ${isSelected ? "" : "primary"}" data-select-project="${escapeAttr(p.id)}">
              ${isSelected ? "Seleccionado" : "Abrir proyecto"}
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  catalogEl.querySelectorAll("[data-select-project]")?.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeProjectId = btn.dataset.selectProject;
      state.projectMinimized = false;
      state.editProjectOpen = false;
      state.takeOffOpen = true;
      renderProjectsOverview();
      renderSelectedProjectWorkspace();
      document.getElementById("selectedProjectWorkspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

// 2) Desplegar toda la información solo cuando se selecciona un proyecto
function renderSelectedProjectWorkspace() {
  const workspaceEl = document.getElementById("selectedProjectWorkspace");
  const titleEl = document.getElementById("selectedProjectTitle");
  const detailEl = document.getElementById("projectDetail");
  if (!workspaceEl || !detailEl) return;

  const user = getCurrentUser();
  const project = getSelectedProject(user);

  if (!project) {
    workspaceEl.classList.add("hidden");
    return;
  }

  workspaceEl.classList.remove("hidden");
  if (titleEl) titleEl.textContent = project.name;

  renderMinimizeState();
  renderEditProjectForm(project);
  renderSidePanels(project);

  const stats = getTaskStats(project.tasks);
  const coverSrc = project.cover || DEFAULT_COVER;

  detailEl.innerHTML = `
    <img src="${escapeAttr(coverSrc)}" alt="Portada de ${escapeAttr(project.name)}" class="project-cover" />
    <div class="project-header-meta">
      <div>
        <h2>${escapeHtml(project.name)}</h2>
        <p class="muted">${escapeHtml(project.desc)}</p>
      </div>
      <span class="badge">Avance: ${stats.doneCount} / ${stats.total}</span>
    </div>
    ${buildActivityChartHtml(project.tasks, false)}
    <div id="tasksContainer"></div>
  `;

  const tasksContainer = document.getElementById("tasksContainer");
  const canAssign = user?.access === "lider" || user?.access === "programador";
  const assignableMembers = getAssignableMembersForProject(project);

  project.tasks.forEach((task) => {
    const row = document.createElement("div");
    row.className = "task-item";

    const deadlineAlert = getDeadlineAlertLevel(task);
    const alertBadge = deadlineAlert
      ? `<span class="badge wip">${escapeHtml(deadlineAlert.label)}</span>`
      : "";

    const statusBadge = task.done
      ? `<span class="badge done">Cumplida</span>`
      : task.assignee
      ? `<span class="badge wip">En ejecución (${escapeHtml(task.assignee)})</span>`
      : `<span class="badge">Sin ejecutar</span>`;

    const dueLabel = task.dueDate
      ? ` · Entrega: <strong>${escapeHtml(formatDueDateDisplay(task.dueDate))}</strong>`
      : ` · Entrega: <span class="muted">Sin fecha</span>`;

    const assignmentMeta = `<div class="muted" style="font-size:0.82rem; margin-top:0.25rem;">
      ${
        task.assignee
          ? `Responsable: <strong>${escapeHtml(task.assignee)}</strong>${
              task.assignedBy ? ` · Asignada por: <strong>${escapeHtml(task.assignedBy)}</strong>` : ""
            }`
          : "Sin responsable asignado"
      }${dueLabel}
    </div>`;

    const leaderAssignSelectHtml = canAssign
      ? `<select class="cell-select task-assign-select" data-task="${task.id}" title="Asignar responsable">
           <option value="">-- Asignar responsable --</option>
           ${assignableMembers
             .map(
               (m) =>
                 `<option value="${escapeAttr(m.name)}" ${task.assignee === m.name ? "selected" : ""}>${escapeHtml(m.name)}</option>`
             )
             .join("")}
         </select>`
      : "";

    row.innerHTML = `
      <div>
        <div>
          <strong>${escapeHtml(task.title)}</strong>
          ${statusBadge}
          ${alertBadge}
        </div>
        ${assignmentMeta}
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:0.4rem; align-items:center;">
        ${leaderAssignSelectHtml}
        <button type="button" class="btn small" data-action="edit" data-task="${task.id}">Editar</button>
        <button type="button" class="btn small primary" data-action="toggle" data-task="${task.id}">${task.done ? "Reabrir" : "Completar"}</button>
      </div>
    `;

    row.querySelector(".task-assign-select")?.addEventListener("change", (ev) => {
      const chosen = ev.target.value.trim();
      task.assignee = chosen || null;
      task.assignedBy = chosen ? user.name : null;

      if (chosen) {
        recordAction(`asignó "${task.title}" a ${chosen} en "${project.name}"`);
      } else {
        recordAction(`quitó el responsable de "${task.title}" en "${project.name}"`);
      }

      markDirty();
      renderAll();
    });

    row.querySelectorAll("button[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.action === "edit") {
          const previousTitle = task.title;
          const previousDate = task.dueDate || "";

          const updatedTitle = prompt("Editar nombre de la actividad:", previousTitle);
          if (updatedTitle === null) return;
          const cleanTitle = updatedTitle.trim();
          if (!cleanTitle) return;

          const updatedDate = prompt(
            "Fecha y hora de entrega (ej. 2026-12-11T15:00 o AAAA-MM-DD, vacío para quitar):",
            previousDate
          );
          if (updatedDate === null) return;
          const cleanDate = updatedDate.trim();

          const titleChanged = cleanTitle !== previousTitle;
          const dateChanged = cleanDate !== previousDate;

          if (titleChanged || dateChanged) {
            task.title = cleanTitle;
            task.dueDate = cleanDate;
            const dateNote = cleanDate ? ` · Entrega: ${formatDueDateDisplay(cleanDate)}` : "";
            recordAction(`editó la actividad "${cleanTitle}"${dateNote} en "${project.name}"`);
            markDirty();
            renderAll();
          }
        } else if (btn.dataset.action === "toggle") {
          task.done = !task.done;
          recordAction(
            `${task.done ? "completó" : "reabrió"} la actividad "${task.title}" en "${project.name}"`
          );
          markDirty();
          renderAll();
        }
      });
    });

    tasksContainer.appendChild(row);
  });

  renderTakeOffVisibility();
  renderTakeOff();
}

// Resumen automático: Módulos por Nivel y Tabla de Vidrios
function renderTakeOffAnalytics(filteredRows) {
  const levelBody = document.getElementById("levelSummaryBody");
  const glassBody = document.getElementById("glassSummaryBody");
  if (!levelBody || !glassBody) return;

  if (!Array.isArray(filteredRows) || filteredRows.length === 0) {
    levelBody.innerHTML = `<tr><td colspan="3" class="muted" style="text-align:center;">Sin datos</td></tr>`;
    glassBody.innerHTML = `<tr><td colspan="5" class="muted" style="text-align:center;">Sin datos</td></tr>`;
    return;
  }

  const levelMap = new Map();
  filteredRows.forEach((r) => {
    const key = r.level || "(Sin nivel)";
    const current = levelMap.get(key) || { level: key, count: 0, qty: 0 };
    current.count += 1;
    current.qty += Number(r.qty) || 0;
    levelMap.set(key, current);
  });

  const levelList = [...levelMap.values()].sort((a, b) =>
    a.level.localeCompare(b.level, undefined, { numeric: true })
  );

  levelBody.innerHTML = levelList
    .map(
      (item) => `
      <tr>
        <td><strong>${escapeHtml(item.level)}</strong></td>
        <td class="num">${item.count}</td>
        <td class="num"><strong>${item.qty}</strong></td>
      </tr>
    `
    )
    .join("");

  const glassMap = new Map();
  filteredRows.forEach((r) => {
    const tag = r.glassTag && r.glassTag !== "-" ? r.glassTag : "(Sin vidrio)";
    const w = r.width || "-";
    const h = r.height || "-";
    const key = `${tag}__${w}__${h}`;
    const current = glassMap.get(key) || { tag, width: w, height: h, count: 0, qty: 0 };
    current.count += 1;
    current.qty += Number(r.qty) || 0;
    glassMap.set(key, current);
  });

  const glassList = [...glassMap.values()].sort((a, b) => b.qty - a.qty);

  glassBody.innerHTML = glassList
    .map(
      (g) => `
      <tr>
        <td><strong>${escapeHtml(g.tag)}</strong></td>
        <td>${escapeHtml(g.width)}</td>
        <td>${escapeHtml(g.height)}</td>
        <td class="num">${g.count}</td>
        <td class="num"><strong>${g.qty}</strong></td>
      </tr>
    `
    )
    .join("");
}

// TAKE OFF TIPO EXCEL
document.getElementById("toSearch")?.addEventListener("input", renderTakeOff);
document.getElementById("toFacadeFilter")?.addEventListener("change", renderTakeOff);
document.getElementById("toLevelFilter")?.addEventListener("change", renderTakeOff);
document.getElementById("toStatusFilter")?.addEventListener("change", renderTakeOff);

document.getElementById("clearToFiltersBtn")?.addEventListener("click", () => {
  document.getElementById("toSearch").value = "";
  document.getElementById("toFacadeFilter").value = "ALL";
  document.getElementById("toLevelFilter").value = "ALL";
  document.getElementById("toStatusFilter").value = "ALL";
  renderTakeOff();
});

function renderTakeOff() {
  const tbody = document.getElementById("takeOffBody");
  const summaryEl = document.getElementById("takeOffSummary");
  const facadeFilter = document.getElementById("toFacadeFilter");
  const levelFilter = document.getElementById("toLevelFilter");
  if (!tbody || !summaryEl || !facadeFilter || !levelFilter) return;

  const user = getCurrentUser();
  const project = getSelectedProject(user);
  const rows = project && Array.isArray(project.takeOff) ? project.takeOff : [];

  const selectedFacade = facadeFilter.value || "ALL";
  const facades = [...new Set(rows.map((r) => r.facade).filter(Boolean))];
  facadeFilter.innerHTML =
    `<option value="ALL">Todas las fachadas</option>` +
    facades.map((f) => `<option value="${escapeAttr(f)}">${escapeHtml(f)}</option>`).join("");
  facadeFilter.value = facades.includes(selectedFacade) ? selectedFacade : "ALL";

  const selectedLevel = levelFilter.value || "ALL";
  const levels = [...new Set(rows.map((r) => r.level).filter(Boolean))];
  levelFilter.innerHTML =
    `<option value="ALL">Todos los niveles</option>` +
    levels.map((l) => `<option value="${escapeAttr(l)}">${escapeHtml(l)}</option>`).join("");
  levelFilter.value = levels.includes(selectedLevel) ? selectedLevel : "ALL";

  const query = (document.getElementById("toSearch")?.value || "").trim().toLowerCase();
  const activeFacade = facadeFilter.value;
  const activeLevel = levelFilter.value;
  const activeStatus = document.getElementById("toStatusFilter")?.value || "ALL";

  const filtered = rows.filter((item) => {
    const matchesQuery =
      !query ||
      [
        item.mark,
        item.sist,
        item.level,
        item.facade,
        item.conf,
        item.item,
        item.moduleName,
        item.glassTag
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);

    const matchesFacade = activeFacade === "ALL" || item.facade === activeFacade;
    const matchesLevel = activeLevel === "ALL" || item.level === activeLevel;
    const matchesStatus = activeStatus === "ALL" || item.status === activeStatus;
    return matchesQuery && matchesFacade && matchesLevel && matchesStatus;
  });

  renderTakeOffAnalytics(filtered);

  const totalQty = filtered.reduce((acc, item) => acc + (Number(item.qty) || 0), 0);

  summaryEl.innerHTML = `
    <div class="summary-pill"><strong>Filas mostradas:</strong> ${filtered.length} / ${rows.length}</div>
    <div class="summary-pill"><strong>QTY total filtrado:</strong> ${totalQty}</div>
  `;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="15" class="muted" style="text-align:center; padding:1.2rem;">No hay filas cargadas o no coinciden con los filtros. Usa el botón "+ Ingresar Take Off (.xlsx)".</td></tr>`;
    return;
  }

  tbody.innerHTML = "";
  filtered.forEach((item, idx) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><strong>${escapeHtml(item.mark)}</strong></td>
      <td>${escapeHtml(item.sist)}</td>
      <td>${escapeHtml(item.level)}</td>
      <td>${escapeHtml(item.facade)}</td>
      <td>${escapeHtml(item.lites)}</td>
      <td>${escapeHtml(item.conf)}</td>
      <td>${escapeHtml(item.item)}</td>
      <td><strong>${escapeHtml(item.moduleName)}</strong></td>
      <td>${escapeHtml(item.width)}</td>
      <td>${escapeHtml(item.height)}</td>
      <td>${escapeHtml(item.glassTag)}</td>
      <td class="num"><strong>${item.qty}</strong></td>
      <td>
        <select class="cell-select" data-id="${item.id}">
          <option value="Pendiente" ${item.status === "Pendiente" ? "selected" : ""}>Pendiente</option>
          <option value="En proceso" ${item.status === "En proceso" ? "selected" : ""}>En proceso</option>
          <option value="Listo" ${item.status === "Listo" ? "selected" : ""}>Listo</option>
        </select>
      </td>
      <td>
        <button type="button" class="btn small" data-del="${item.id}">Quitar</button>
      </td>
    `;

    tr.querySelector(".cell-select")?.addEventListener("change", (ev) => {
      item.status = ev.target.value;
      recordAction(`cambió fila ${item.mark || item.item || idx + 1} a "${item.status}" en "${project.name}"`);
      markDirty();
      renderAll();
    });

    tr.querySelector("[data-del]")?.addEventListener("click", () => {
      project.takeOff = project.takeOff.filter((r) => r.id !== item.id);
      recordAction(`quitó una fila de Take Off en "${project.name}"`);
      markDirty();
      renderAll();
    });

    tbody.appendChild(tr);
  });
}

// Lecciones aprendidas
document.getElementById("lessonForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const titleEl = document.getElementById("lessonTitle");
  const noteEl = document.getElementById("lessonNote");
  const title = titleEl.value.trim();
  state.lessons.unshift({
    id: `l-${Date.now()}`,
    title,
    note: noteEl.value.trim()
  });
  recordAction(`registró la lección "${title}"`);
  titleEl.value = "";
  noteEl.value = "";
  markDirty();
  renderAll();
});

function renderLessons() {
  const list = document.getElementById("lessonsList");
  if (!list) return;
  list.innerHTML = state.lessons
    .map(
      (l) => `
      <div class="card">
        <strong>${escapeHtml(l.title)}</strong>
        <p class="muted" style="margin-top:0.35rem;">${escapeHtml(l.note)}</p>
      </div>
    `
    )
    .join("");
}

// Integrantes y puestos (directorio)
function renderMembers() {
  const grid = document.getElementById("membersGrid");
  if (!grid) return;
  grid.innerHTML = state.members
    .map(
      (m) => `
      <div class="card">
        <strong>${escapeHtml(m.name)}</strong>
        <p class="muted" style="margin-top:0.3rem;">Puesto: ${escapeHtml(m.position || "-")}</p>
        <span class="badge" style="margin-left:0; margin-top:0.5rem; display:inline-block;">
          Rol: ${formatRoleLabel(m.access)}
        </span>
      </div>
    `
    )
    .join("");
}

// Chat grupal
document.getElementById("chatForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const senderEl = document.getElementById("chatSender");
  const inputEl = document.getElementById("chatInput");
  state.chat.push({
    id: `c-${Date.now()}`,
    sender: senderEl.value.trim(),
    text: inputEl.value.trim()
  });
  recordAction("envió un mensaje en el Chat Grupal");
  inputEl.value = "";
  markDirty();
  renderChat();
  renderActivityLog();
  renderLeaderAlertsTab();
  renderSaveIndicator();
});

function renderChat() {
  const box = document.getElementById("chatMessages");
  if (!box) return;
  box.innerHTML = state.chat
    .map(
      (c) => `
      <div class="chat-msg">
        <strong>${escapeHtml(c.sender)}:</strong> ${escapeHtml(c.text)}
      </div>
    `
    )
    .join("");
  box.scrollTop = box.scrollHeight;
}

function renderRoleVisibility() {
  const user = getCurrentUser();
  const isProgrammer = user?.access === "programador";
  const isLeader = user?.access === "lider" || isProgrammer;

  document.querySelectorAll(".programmer-only").forEach((el) => {
    el.classList.toggle("hidden", !isProgrammer);
  });

  document.querySelectorAll(".leader-only").forEach((el) => {
    el.classList.toggle("hidden", !isLeader);
  });

  const activeSection = document.querySelector(".section.active");
  if (activeSection && activeSection.classList.contains("hidden")) {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));
    document.querySelector('.tab-btn[data-section="proyectos"]')?.classList.add("active");
    document.getElementById("sec-proyectos")?.classList.add("active");
  }

  const editForm = document.getElementById("editProjectForm");
  if (editForm) {
    editForm.classList.toggle("hidden", !state.editProjectOpen || !isLeader);
  }

  const lockedNotice = document.getElementById("permissionsLockedNotice");
  if (lockedNotice) {
    lockedNotice.classList.toggle("hidden", isProgrammer);
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function escapeAttr(text) {
  return String(text ?? "").replace(/"/g, "&quot;");
}

function renderAll() {
  const loggedIn = renderAuthScreen();
  if (!loggedIn) return;

  renderSaveIndicator();
  renderNoticesCollapse();
  checkDeadlineNotifications();
  renderActivityLog();
  renderLeaderAlertsTab();
  renderPermissionsTab();
  renderTaskAssigneeOptions();
  renderProjectsOverview();
  renderSelectedProjectWorkspace();
  renderLessons();
  renderMembers();
  renderChat();
  renderRoleVisibility();
}

setInterval(() => {
  if (getCurrentUser()) {
    checkDeadlineNotifications();
    renderLeaderAlertsTab();
  }
}, 60000);

renderAll();
