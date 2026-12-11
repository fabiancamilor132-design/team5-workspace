/* =========================================
   TEAM 5 – WORKSPACE COMPLETO + SUPABASE AUTH
   ========================================= */

const SUPABASE_URL = "https://lhrdwgrhzmeumtzywhqq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_cpZwwPc4HuhuxjIchTRlhA_-jVxe_ev";

const STATE_TABLE = "public.team5_state";
const STATE_TABLE_NAME = "team5_state";
const STATE_ROW_ID = "default";

const USER_ALIAS_TO_EMAIL = {
  "admin": "admin@team5.local",
  "asilva": "asilva@team5.local",
  "lvelasquez": "lvelasquez@team5.local",
  "david.zapata": "david.zapata@team5.local",
  "valery.z": "valery.z@team5.local",
  "gcarmonat": "gcarmonat@team5.local"
};

// Roles: "admin" (Administrador), "lider" (Líder), "integrante" (Integrante)
const TEAM_MEMBERS = [
  { username: "admin", name: "Administrador General", role: "admin" },
  { username: "asilva", name: "A. Silva", role: "lider" },
  { username: "lvelasquez", name: "L. Velásquez", role: "lider" },
  { username: "david.zapata", name: "David Zapata", role: "integrante" },
  { username: "valery.z", name: "Valery Z.", role: "integrante" },
  { username: "gcarmonat", name: "G. Carmona T.", role: "integrante" }
];

const ROLE_LABELS = {
  admin: "Administrador",
  lider: "Líder",
  integrante: "Integrante"
};

const TODAY_ISO = new Date().toISOString().slice(0, 10);

const DEFAULT_STATE = {
  projects: [
    {
      id: "proj-1",
      name: "1401 BRICKELL SANTANDER",
      description: "Proyecto principal del equipo con control de tareas, actividades, producciones y take off.",
      owner: "asilva",
      status: "en-progreso"
    }
  ],
  tasks: [
    {
      id: "task-1",
      title: "Validar sesión y sincronización en Supabase",
      projectId: "proj-1",
      assignee: "admin",
      priority: "alta",
      status: "completado"
    },
    {
      id: "task-2",
      title: "Revisar avances de actividades y take off",
      projectId: "proj-1",
      assignee: "david.zapata",
      priority: "media",
      status: "en-progreso"
    }
  ],
  activities: [
    {
      id: "actv-1",
      title: "Revisión de planos y alcance inicial",
      projectId: "proj-1",
      assignee: "asilva",
      date: TODAY_ISO,
      status: "en-progreso"
    },
    {
      id: "actv-2",
      title: "Levantamiento de información en campo",
      projectId: "proj-1",
      assignee: "valery.z",
      date: TODAY_ISO,
      status: "pendiente"
    }
  ],
  productions: [
    {
      id: "prod-1",
      title: "Paquete de entregables semanales",
      projectId: "proj-1",
      assignee: "lvelasquez",
      quantity: 12,
      date: TODAY_ISO,
      status: "en-progreso"
    }
  ],
  takeoffs: [
    {
      id: "to-1",
      title: "Cuantificación de ítems base del proyecto",
      projectId: "proj-1",
      assignee: "gcarmonat",
      quantity: 150,
      unit: "und",
      date: TODAY_ISO,
      status: "en-progreso"
    }
  ],
  activity: [
    {
      id: "act-1",
      text: "Workspace TEAM 5 inicializado con Resumen, Proyectos, Tareas, Actividades, Producciones y Take Off.",
      time: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })
    }
  ]
};

const supabaseClient =
  window.supabase && typeof window.supabase.createClient === "function"
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      })
    : null;

const els = {
  loginScreen: document.getElementById("loginScreen"),
  loginForm: document.getElementById("loginForm"),
  loginUser: document.getElementById("loginUser"),
  loginPass: document.getElementById("loginPass"),
  loginSubmitBtn: document.getElementById("loginSubmitBtn"),
  loginError: document.getElementById("loginError"),

  appShell: document.getElementById("appShell"),
  currentUserBadge: document.getElementById("currentUserBadge"),
  currentRoleBadge: document.getElementById("currentRoleBadge"),
  logoutBtn: document.getElementById("logoutBtn"),

  navTabs: Array.from(document.querySelectorAll(".nav-tab")),
  views: Array.from(document.querySelectorAll(".workspace-view")),

  statTotalProjects: document.getElementById("statTotalProjects"),
  statActiveTasks: document.getElementById("statActiveTasks"),
  statTotalActivities: document.getElementById("statTotalActivities"),
  statTotalProductions: document.getElementById("statTotalProductions"),
  statTotalTakeoffs: document.getElementById("statTotalTakeoffs"),
  statMembers: document.getElementById("statMembers"),

  resumenTaskProgress: document.getElementById("resumenTaskProgress"),
  resumenTaskDetail: document.getElementById("resumenTaskDetail"),
  resumenProductionUnits: document.getElementById("resumenProductionUnits"),
  resumenTakeoffQty: document.getElementById("resumenTakeoffQty"),
  resumenRemindersList: document.getElementById("resumenRemindersList"),
  reportSummaryCounts: document.getElementById("reportSummaryCounts"),

  filterStatus: document.getElementById("filterStatus"),
  filterMember: document.getElementById("filterMember"),
  searchWorkspace: document.getElementById("searchWorkspace"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),

  syncStatusText: document.getElementById("syncStatusText"),
  syncNowBtn: document.getElementById("syncNowBtn"),
  exportExcelBtn: document.getElementById("exportExcelBtn"),
  downloadReportExcelBtn: document.getElementById("downloadReportExcelBtn"),

  workspaceBanner: document.getElementById("workspaceBanner"),
  projectsList: document.getElementById("projectsList"),
  tasksTableBody: document.getElementById("tasksTableBody"),
  activitiesTableBody: document.getElementById("activitiesTableBody"),
  productionsTableBody: document.getElementById("productionsTableBody"),
  takeoffTableBody: document.getElementById("takeoffTableBody"),
  membersGrid: document.getElementById("membersGrid"),
  activityLogList: document.getElementById("activityLogList"),

  // Modales Proyecto
  openNewProjectModalBtn: document.getElementById("openNewProjectModalBtn"),
  projectModal: document.getElementById("projectModal"),
  projectModalTitle: document.getElementById("projectModalTitle"),
  closeProjectModalBtn: document.getElementById("closeProjectModalBtn"),
  cancelProjectModalBtn: document.getElementById("cancelProjectModalBtn"),
  projectForm: document.getElementById("projectForm"),
  projectIdInput: document.getElementById("projectIdInput"),
  projectNameInput: document.getElementById("projectNameInput"),
  projectDescInput: document.getElementById("projectDescInput"),
  projectOwnerInput: document.getElementById("projectOwnerInput"),
  projectStatusInput: document.getElementById("projectStatusInput"),

  // Modales Tarea
  openNewTaskModalBtn: document.getElementById("openNewTaskModalBtn"),
  taskModal: document.getElementById("taskModal"),
  taskModalTitle: document.getElementById("taskModalTitle"),
  closeTaskModalBtn: document.getElementById("closeTaskModalBtn"),
  cancelTaskModalBtn: document.getElementById("cancelTaskModalBtn"),
  taskForm: document.getElementById("taskForm"),
  taskIdInput: document.getElementById("taskIdInput"),
  taskTitleInput: document.getElementById("taskTitleInput"),
  taskProjectInput: document.getElementById("taskProjectInput"),
  taskAssigneeInput: document.getElementById("taskAssigneeInput"),
  taskPriorityInput: document.getElementById("taskPriorityInput"),
  taskStatusInput: document.getElementById("taskStatusInput"),

  // Modales Actividad
  openNewActivityModalBtn: document.getElementById("openNewActivityModalBtn"),
  activityModal: document.getElementById("activityModal"),
  activityModalTitle: document.getElementById("activityModalTitle"),
  closeActivityModalBtn: document.getElementById("closeActivityModalBtn"),
  cancelActivityModalBtn: document.getElementById("cancelActivityModalBtn"),
  activityForm: document.getElementById("activityForm"),
  activityIdInput: document.getElementById("activityIdInput"),
  activityTitleInput: document.getElementById("activityTitleInput"),
  activityProjectInput: document.getElementById("activityProjectInput"),
  activityAssigneeInput: document.getElementById("activityAssigneeInput"),
  activityDateInput: document.getElementById("activityDateInput"),
  activityStatusInput: document.getElementById("activityStatusInput"),

  // Modales Producción
  openNewProductionModalBtn: document.getElementById("openNewProductionModalBtn"),
  productionModal: document.getElementById("productionModal"),
  productionModalTitle: document.getElementById("productionModalTitle"),
  closeProductionModalBtn: document.getElementById("closeProductionModalBtn"),
  cancelProductionModalBtn: document.getElementById("cancelProductionModalBtn"),
  productionForm: document.getElementById("productionForm"),
  productionIdInput: document.getElementById("productionIdInput"),
  productionTitleInput: document.getElementById("productionTitleInput"),
  productionProjectInput: document.getElementById("productionProjectInput"),
  productionAssigneeInput: document.getElementById("productionAssigneeInput"),
  productionQtyInput: document.getElementById("productionQtyInput"),
  productionDateInput: document.getElementById("productionDateInput"),
  productionStatusInput: document.getElementById("productionStatusInput"),

  // Modales Take Off
  openNewTakeoffModalBtn: document.getElementById("openNewTakeoffModalBtn"),
  takeoffModal: document.getElementById("takeoffModal"),
  takeoffModalTitle: document.getElementById("takeoffModalTitle"),
  closeTakeoffModalBtn: document.getElementById("closeTakeoffModalBtn"),
  cancelTakeoffModalBtn: document.getElementById("cancelTakeoffModalBtn"),
  takeoffForm: document.getElementById("takeoffForm"),
  takeoffIdInput: document.getElementById("takeoffIdInput"),
  takeoffConceptInput: document.getElementById("takeoffConceptInput"),
  takeoffProjectInput: document.getElementById("takeoffProjectInput"),
  takeoffAssigneeInput: document.getElementById("takeoffAssigneeInput"),
  takeoffQtyInput: document.getElementById("takeoffQtyInput"),
  takeoffUnitInput: document.getElementById("takeoffUnitInput"),
  takeoffStatusInput: document.getElementById("takeoffStatusInput")
};

let currentSession = null;
let currentProfile = { username: "invitado", name: "Usuario", role: "integrante", email: "" };
let appState = cloneState(DEFAULT_STATE);
let isRendering = false;

function cloneState(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function normalizeRole(rawRole) {
  const r = String(rawRole || "").toLowerCase().trim();
  if (r === "admin" || r === "administrador") return "admin";
  if (r === "lider" || r === "líder" || r === "leader") return "lider";
  return "integrante";
}

function getRoleLabel(role) {
  return ROLE_LABELS[normalizeRole(role)] || "Integrante";
}

function canManageProjects() {
  const r = normalizeRole(currentProfile.role);
  return r === "admin" || r === "lider";
}

function resolveEmailFromInput(rawInput) {
  const cleaned = String(rawInput || "").trim().toLowerCase();
  if (!cleaned) return "";
  if (cleaned.includes("@")) return cleaned;
  return USER_ALIAS_TO_EMAIL[cleaned] || `${cleaned}@team5.local`;
}

function resolveProfileFromUser(user) {
  const email = String(user?.email || "").toLowerCase();
  const metaRole = String(user?.user_metadata?.role || "").toLowerCase();
  const aliasFromEmail = email.endsWith("@team5.local") ? email.replace("@team5.local", "") : email.split("@")[0];

  const foundMember = TEAM_MEMBERS.find(
    (m) => m.username.toLowerCase() === aliasFromEmail || `${m.username.toLowerCase()}@team5.local` === email
  );

  let role = metaRole ? normalizeRole(metaRole) : foundMember?.role || "integrante";
  if (email === "admin@team5.local" || aliasFromEmail === "admin") {
    role = "admin";
  }

  return {
    username: foundMember?.username || aliasFromEmail || "usuario",
    name: foundMember?.name || user?.user_metadata?.name || aliasFromEmail || "Usuario",
    role,
    email
  };
}

function showBanner(message) {
  if (!els.workspaceBanner) return;
  els.workspaceBanner.textContent = message;
  els.workspaceBanner.style.display = "block";
}

function showLoginError(message) {
  if (!els.loginError) return;
  els.loginError.textContent = message;
  els.loginError.style.display = "block";
}

function clearLoginError() {
  if (!els.loginError) return;
  els.loginError.textContent = "";
  els.loginError.style.display = "none";
}

function showLoginView() {
  if (els.appShell) {
    els.appShell.style.display = "none";
    els.appShell.classList.add("hidden");
  }
  if (els.loginScreen) {
    els.loginScreen.classList.remove("hidden");
    els.loginScreen.style.display = "flex";
  }
}

function showAppView() {
  if (els.loginScreen) {
    els.loginScreen.classList.add("hidden");
    els.loginScreen.style.display = "none";
  }
  if (els.appShell) {
    els.appShell.classList.remove("hidden");
    els.appShell.style.display = "flex";
  }
}

function switchView(viewId) {
  els.navTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.view === viewId);
  });
  els.views.forEach((view) => {
    const isTarget = view.id === viewId;
    view.classList.toggle("active", isTarget);
    view.style.display = isTarget ? "block" : "none";
  });
}

function logActivity(text) {
  const time = new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
  appState.activity.unshift({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    text,
    time
  });
  if (appState.activity.length > 50) {
    appState.activity = appState.activity.slice(0, 50);
  }
}

function normalizeLoadedPayload(remotePayload) {
  const fallback = cloneState(DEFAULT_STATE);
  return {
    projects: Array.isArray(remotePayload.projects) ? remotePayload.projects : fallback.projects,
    tasks: Array.isArray(remotePayload.tasks) ? remotePayload.tasks : fallback.tasks,
    activities: Array.isArray(remotePayload.activities) ? remotePayload.activities : fallback.activities,
    productions: Array.isArray(remotePayload.productions) ? remotePayload.productions : fallback.productions,
    takeoffs: Array.isArray(remotePayload.takeoffs) ? remotePayload.takeoffs : fallback.takeoffs,
    activity: Array.isArray(remotePayload.activity) ? remotePayload.activity : fallback.activity
  };
}

async function loadStateFromSupabase() {
  if (!supabaseClient || !currentSession) return;
  if (els.syncStatusText) {
    els.syncStatusText.textContent = `Sincronizando con ${STATE_TABLE}...`;
  }

  try {
    const { data, error } = await supabaseClient
      .from(STATE_TABLE_NAME)
      .select("id, payload, data, state")
      .eq("id", STATE_ROW_ID)
      .maybeSingle();

    if (error) {
      console.warn("Aviso al leer team5_state:", error.message);
      if (els.syncStatusText) {
        els.syncStatusText.textContent = "Modo local activo (revisar tabla team5_state o RLS).";
      }
      return;
    }

    const remotePayload = data?.payload || data?.data || data?.state || null;
    if (remotePayload && typeof remotePayload === "object") {
      appState = normalizeLoadedPayload(remotePayload);
      if (els.syncStatusText) {
        els.syncStatusText.textContent = "Sincronizado con Supabase.";
      }
    } else if (els.syncStatusText) {
      els.syncStatusText.textContent = "Conectado a Supabase (sin registro previo aún).";
    }
  } catch (err) {
    console.warn("Error de red al cargar estado:", err);
    if (els.syncStatusText) {
      els.syncStatusText.textContent = "Sin conexión remota; usando estado actual.";
    }
  }
}

async function saveStateToSupabase() {
  if (!supabaseClient || !currentSession) return;
  if (els.syncStatusText) {
    els.syncStatusText.textContent = "Guardando cambios en Supabase...";
  }

  try {
    const { error } = await supabaseClient
      .from(STATE_TABLE_NAME)
      .upsert(
        {
          id: STATE_ROW_ID,
          payload: appState,
          updated_at: new Date().toISOString()
        },
        { onConflict: "id" }
      );

    if (error) {
      console.warn("No se pudo guardar en team5_state:", error.message);
      if (els.syncStatusText) {
        els.syncStatusText.textContent = `Error al guardar: ${error.message}`;
      }
      return;
    }

    if (els.syncStatusText) {
      els.syncStatusText.textContent = "Cambios guardados en Supabase.";
    }
  } catch (err) {
    console.warn("Excepción al guardar estado:", err);
    if (els.syncStatusText) {
      els.syncStatusText.textContent = "Error de red al guardar en Supabase.";
    }
  }
}

function getFilteredData() {
  const statusFilter = els.filterStatus ? els.filterStatus.value : "all";
  const memberFilter = els.filterMember ? els.filterMember.value : "all";
  const query = String(els.searchWorkspace ? els.searchWorkspace.value : "").trim().toLowerCase();

  const getProjectName = (projectId) => {
    const found = appState.projects.find((p) => p.id === projectId);
    return found ? found.name : "General";
  };

  const filteredProjects = appState.projects.filter((p) => {
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    const matchMember = memberFilter === "all" || p.owner === memberFilter;
    const matchQuery =
      !query ||
      String(p.name || "").toLowerCase().includes(query) ||
      String(p.description || "").toLowerCase().includes(query) ||
      String(p.owner || "").toLowerCase().includes(query);
    return matchStatus && matchMember && matchQuery;
  });

  const filteredTasks = appState.tasks.filter((t) => {
    const matchStatus = statusFilter === "all" || t.status === statusFilter;
    const matchMember = memberFilter === "all" || t.assignee === memberFilter;
    const matchQuery =
      !query ||
      String(t.title || "").toLowerCase().includes(query) ||
      String(t.assignee || "").toLowerCase().includes(query) ||
      getProjectName(t.projectId).toLowerCase().includes(query);
    return matchStatus && matchMember && matchQuery;
  });

  const filteredActivities = appState.activities.filter((a) => {
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    const matchMember = memberFilter === "all" || a.assignee === memberFilter;
    const matchQuery =
      !query ||
      String(a.title || "").toLowerCase().includes(query) ||
      String(a.assignee || "").toLowerCase().includes(query) ||
      getProjectName(a.projectId).toLowerCase().includes(query);
    return matchStatus && matchMember && matchQuery;
  });

  const filteredProductions = appState.productions.filter((pr) => {
    const matchStatus = statusFilter === "all" || pr.status === statusFilter;
    const matchMember = memberFilter === "all" || pr.assignee === memberFilter;
    const matchQuery =
      !query ||
      String(pr.title || "").toLowerCase().includes(query) ||
      String(pr.assignee || "").toLowerCase().includes(query) ||
      getProjectName(pr.projectId).toLowerCase().includes(query);
    return matchStatus && matchMember && matchQuery;
  });

  const filteredTakeoffs = appState.takeoffs.filter((to) => {
    const matchStatus = statusFilter === "all" || to.status === statusFilter;
    const matchMember = memberFilter === "all" || to.assignee === memberFilter;
    const matchQuery =
      !query ||
      String(to.title || "").toLowerCase().includes(query) ||
      String(to.unit || "").toLowerCase().includes(query) ||
      String(to.assignee || "").toLowerCase().includes(query) ||
      getProjectName(to.projectId).toLowerCase().includes(query);
    return matchStatus && matchMember && matchQuery;
  });

  return {
    filteredProjects,
    filteredTasks,
    filteredActivities,
    filteredProductions,
    filteredTakeoffs
  };
}

function renderWorkspace() {
  if (isRendering) return;
  isRendering = true;

  try {
    const roleLabel = getRoleLabel(currentProfile.role);
    if (els.currentUserBadge) {
      els.currentUserBadge.textContent = `${currentProfile.username} (${currentProfile.name})`;
    }
    if (els.currentRoleBadge) {
      els.currentRoleBadge.textContent = `Rol: ${roleLabel}`;
    }

    const canProj = canManageProjects();
    if (els.openNewProjectModalBtn) {
      els.openNewProjectModalBtn.style.display = canProj ? "inline-flex" : "none";
    }

    const totalProjects = appState.projects.length;
    const completedTasks = appState.tasks.filter((t) => t.status === "completado").length;
    const activeTasks = appState.tasks.filter((t) => t.status !== "completado").length;
    const totalActivities = appState.activities.length;
    const totalProductions = appState.productions.length;
    const totalTakeoffs = appState.takeoffs.length;

    if (els.statTotalProjects) els.statTotalProjects.textContent = String(totalProjects);
    if (els.statActiveTasks) els.statActiveTasks.textContent = String(activeTasks);
    if (els.statTotalActivities) els.statTotalActivities.textContent = String(totalActivities);
    if (els.statTotalProductions) els.statTotalProductions.textContent = String(totalProductions);
    if (els.statTotalTakeoffs) els.statTotalTakeoffs.textContent = String(totalTakeoffs);
    if (els.statMembers) els.statMembers.textContent = String(TEAM_MEMBERS.length);

    // Resumen KPIs
    const pctTasks =
      appState.tasks.length > 0 ? Math.round((completedTasks / appState.tasks.length) * 100) : 0;
    if (els.resumenTaskProgress) els.resumenTaskProgress.textContent = `${pctTasks}%`;
    if (els.resumenTaskDetail) {
      els.resumenTaskDetail.textContent = `${completedTasks} de ${appState.tasks.length} tareas completadas`;
    }

    const sumProd = appState.productions.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0);
    if (els.resumenProductionUnits) els.resumenProductionUnits.textContent = String(sumProd);

    const sumTakeoff = appState.takeoffs.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0);
    if (els.resumenTakeoffQty) els.resumenTakeoffQty.textContent = String(sumTakeoff);

    // Recordatorios en Resumen
    if (els.resumenRemindersList) {
      const pendingItems = [
        ...appState.tasks
          .filter((t) => t.status !== "completado")
          .map((t) => ({ text: `[Tarea] ${t.title}`, meta: t.assignee })),
        ...appState.activities
          .filter((a) => a.status !== "completado")
          .map((a) => ({ text: `[Actividad] ${a.title}`, meta: a.assignee }))
      ].slice(0, 6);

      if (pendingItems.length === 0) {
        els.resumenRemindersList.innerHTML = `<li class="activity-item"><span>Sin pendientes abiertos.</span><span class="muted">Al día</span></li>`;
      } else {
        els.resumenRemindersList.innerHTML = pendingItems
          .map(
            (p) =>
              `<li class="activity-item"><span>${escapeHtml(p.text)}</span><span class="muted">${escapeHtml(p.meta)}</span></li>`
          )
          .join("");
      }
    }

    const {
      filteredProjects,
      filteredTasks,
      filteredActivities,
      filteredProductions,
      filteredTakeoffs
    } = getFilteredData();

    const getProjectName = (projectId) => {
      const found = appState.projects.find((p) => p.id === projectId);
      return found ? found.name : "General";
    };

    // Proyectos
    if (els.projectsList) {
      if (filteredProjects.length === 0) {
        els.projectsList.innerHTML = `<div class="card"><p class="muted">No hay proyectos que coincidan con el filtro actual.</p></div>`;
      } else {
        els.projectsList.innerHTML = filteredProjects
          .map(
            (proj) => `
            <article class="item-card">
              <div>
                <div class="item-card-header">
                  <h3 class="item-card-title">${escapeHtml(proj.name)}</h3>
                  <span class="badge status-${escapeHtml(proj.status)}">${escapeHtml(proj.status)}</span>
                </div>
                <p class="muted" style="margin-top:0.45rem;">${escapeHtml(proj.description || "Sin descripción")}</p>
              </div>
              <div>
                <div class="item-card-meta">
                  <span>Responsable: <strong>${escapeHtml(proj.owner)}</strong></span>
                </div>
                ${
                  canProj
                    ? `<div class="item-card-actions">
                        <button type="button" class="btn btn-secondary btn-sm" onclick="editProject('${escapeAttr(proj.id)}')">Editar</button>
                        <button type="button" class="btn btn-danger btn-sm" onclick="deleteProject('${escapeAttr(proj.id)}')">Eliminar</button>
                      </div>`
                    : `<div class="item-card-meta" style="margin-top:0.45rem;"><span>Vista de ${escapeHtml(roleLabel)}</span></div>`
                }
              </div>
            </article>
          `
          )
          .join("");
      }
    }

    // Tareas
    if (els.tasksTableBody) {
      if (filteredTasks.length === 0) {
        els.tasksTableBody.innerHTML = `<tr><td colspan="6" class="muted">No hay tareas que coincidan con el filtro actual.</td></tr>`;
      } else {
        els.tasksTableBody.innerHTML = filteredTasks
          .map(
            (task) => `
            <tr>
              <td><strong>${escapeHtml(task.title)}</strong></td>
              <td>${escapeHtml(getProjectName(task.projectId))}</td>
              <td>${escapeHtml(task.assignee)}</td>
              <td><span class="badge priority-${escapeHtml(task.priority)}">${escapeHtml(task.priority)}</span></td>
              <td><span class="badge status-${escapeHtml(task.status)}">${escapeHtml(task.status)}</span></td>
              <td>
                <button type="button" class="btn btn-secondary btn-sm" onclick="editTask('${escapeAttr(task.id)}')">Editar</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="deleteTask('${escapeAttr(task.id)}')">Eliminar</button>
              </td>
            </tr>
          `
          )
          .join("");
      }
    }

    // Actividades
    if (els.activitiesTableBody) {
      if (filteredActivities.length === 0) {
        els.activitiesTableBody.innerHTML = `<tr><td colspan="6" class="muted">No hay actividades registradas.</td></tr>`;
      } else {
        els.activitiesTableBody.innerHTML = filteredActivities
          .map(
            (act) => `
            <tr>
              <td><strong>${escapeHtml(act.title)}</strong></td>
              <td>${escapeHtml(getProjectName(act.projectId))}</td>
              <td>${escapeHtml(act.assignee)}</td>
              <td>${escapeHtml(act.date || TODAY_ISO)}</td>
              <td><span class="badge status-${escapeHtml(act.status)}">${escapeHtml(act.status)}</span></td>
              <td>
                <button type="button" class="btn btn-secondary btn-sm" onclick="editActivityItem('${escapeAttr(act.id)}')">Editar</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="deleteActivityItem('${escapeAttr(act.id)}')">Eliminar</button>
              </td>
            </tr>
          `
          )
          .join("");
      }
    }

    // Producciones
    if (els.productionsTableBody) {
      if (filteredProductions.length === 0) {
        els.productionsTableBody.innerHTML = `<tr><td colspan="7" class="muted">No hay producciones registradas.</td></tr>`;
      } else {
        els.productionsTableBody.innerHTML = filteredProductions
          .map(
            (pr) => `
            <tr>
              <td><strong>${escapeHtml(pr.title)}</strong></td>
              <td>${escapeHtml(getProjectName(pr.projectId))}</td>
              <td>${escapeHtml(pr.assignee)}</td>
              <td><strong>${escapeHtml(String(pr.quantity ?? 0))}</strong></td>
              <td>${escapeHtml(pr.date || TODAY_ISO)}</td>
              <td><span class="badge status-${escapeHtml(pr.status)}">${escapeHtml(pr.status)}</span></td>
              <td>
                <button type="button" class="btn btn-secondary btn-sm" onclick="editProductionItem('${escapeAttr(pr.id)}')">Editar</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="deleteProductionItem('${escapeAttr(pr.id)}')">Eliminar</button>
              </td>
            </tr>
          `
          )
          .join("");
      }
    }

    // Take Off
    if (els.takeoffTableBody) {
      if (filteredTakeoffs.length === 0) {
        els.takeoffTableBody.innerHTML = `<tr><td colspan="7" class="muted">No hay ítems de Take Off registrados.</td></tr>`;
      } else {
        els.takeoffTableBody.innerHTML = filteredTakeoffs
          .map(
            (to) => `
            <tr>
              <td><strong>${escapeHtml(to.title)}</strong></td>
              <td>${escapeHtml(getProjectName(to.projectId))}</td>
              <td>${escapeHtml(to.assignee)}</td>
              <td><strong>${escapeHtml(String(to.quantity ?? 0))}</strong></td>
              <td>${escapeHtml(to.unit || "und")}</td>
              <td><span class="badge status-${escapeHtml(to.status)}">${escapeHtml(to.status)}</span></td>
              <td>
                <button type="button" class="btn btn-secondary btn-sm" onclick="editTakeoffItem('${escapeAttr(to.id)}')">Editar</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="deleteTakeoffItem('${escapeAttr(to.id)}')">Eliminar</button>
              </td>
            </tr>
          `
          )
          .join("");
      }
    }

    // Equipo y Roles
    if (els.membersGrid) {
      els.membersGrid.innerHTML = TEAM_MEMBERS.map(
        (m) => `
          <article class="item-card">
            <div>
              <div class="item-card-header">
                <h3 class="item-card-title">${escapeHtml(m.name)}</h3>
                <span class="role-badge">${escapeHtml(getRoleLabel(m.role))}</span>
              </div>
              <p class="muted" style="margin-top:0.35rem;">Usuario: <code>${escapeHtml(m.username)}</code></p>
              <p class="muted">Correo Auth: <code>${escapeHtml(m.username)}@team5.local</code></p>
            </div>
          </article>
        `
      ).join("");
    }

    // Bitácora
    if (els.activityLogList) {
      els.activityLogList.innerHTML = appState.activity
        .map(
          (item) => `
            <li class="activity-item">
              <span>${escapeHtml(item.text)}</span>
              <span class="muted">${escapeHtml(item.time)}</span>
            </li>
          `
        )
        .join("");
    }

    // Resumen Reportes
    if (els.reportSummaryCounts) {
      els.reportSummaryCounts.innerHTML = `
        <div class="stat-box"><span class="stat-label">Proyectos</span><span class="stat-value">${totalProjects}</span></div>
        <div class="stat-box"><span class="stat-label">Tareas</span><span class="stat-value">${appState.tasks.length}</span></div>
        <div class="stat-box"><span class="stat-label">Actividades</span><span class="stat-value">${totalActivities}</span></div>
        <div class="stat-box"><span class="stat-label">Producciones</span><span class="stat-value">${totalProductions}</span></div>
        <div class="stat-box"><span class="stat-label">Take Off</span><span class="stat-value">${totalTakeoffs}</span></div>
      `;
    }
  } finally {
    isRendering = false;
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(str) {
  return String(str ?? "").replaceAll("'", "\\'").replaceAll('"', "&quot;");
}

function populateProjectSelect(selectEl, selectedId = "") {
  if (!selectEl) return;
  if (appState.projects.length === 0) {
    selectEl.innerHTML = `<option value="">Sin proyecto</option>`;
    return;
  }
  selectEl.innerHTML = appState.projects
    .map((p) => `<option value="${escapeAttr(p.id)}" ${p.id === selectedId ? "selected" : ""}>${escapeHtml(p.name)}</option>`)
    .join("");
}

// Modales CRUD
function openProjectModal(project = null) {
  if (!canManageProjects()) {
    showBanner("Solo Administrador o Líder pueden crear o editar proyectos.");
    return;
  }
  if (!els.projectModal) return;
  els.projectModalTitle.textContent = project ? "Editar Proyecto" : "Nuevo Proyecto";
  els.projectIdInput.value = project ? project.id : "";
  els.projectNameInput.value = project ? project.name : "";
  els.projectDescInput.value = project ? project.description || "" : "";
  els.projectOwnerInput.value = project ? project.owner : currentProfile.username || "asilva";
  els.projectStatusInput.value = project ? project.status : "pendiente";
  els.projectModal.style.display = "flex";
}

function closeProjectModal() {
  if (els.projectModal) els.projectModal.style.display = "none";
}

function openTaskModal(task = null) {
  if (!els.taskModal) return;
  populateProjectSelect(els.taskProjectInput, task ? task.projectId : appState.projects[0]?.id || "");
  els.taskModalTitle.textContent = task ? "Editar Tarea" : "Nueva Tarea";
  els.taskIdInput.value = task ? task.id : "";
  els.taskTitleInput.value = task ? task.title : "";
  els.taskAssigneeInput.value = task ? task.assignee : currentProfile.username || "david.zapata";
  els.taskPriorityInput.value = task ? task.priority : "media";
  els.taskStatusInput.value = task ? task.status : "pendiente";
  els.taskModal.style.display = "flex";
}

function closeTaskModal() {
  if (els.taskModal) els.taskModal.style.display = "none";
}

function openActivityModal(item = null) {
  if (!els.activityModal) return;
  populateProjectSelect(els.activityProjectInput, item ? item.projectId : appState.projects[0]?.id || "");
  els.activityModalTitle.textContent = item ? "Editar Actividad" : "Nueva Actividad";
  els.activityIdInput.value = item ? item.id : "";
  els.activityTitleInput.value = item ? item.title : "";
  els.activityAssigneeInput.value = item ? item.assignee : currentProfile.username || "asilva";
  els.activityDateInput.value = item ? item.date || TODAY_ISO : TODAY_ISO;
  els.activityStatusInput.value = item ? item.status : "pendiente";
  els.activityModal.style.display = "flex";
}

function closeActivityModal() {
  if (els.activityModal) els.activityModal.style.display = "none";
}

function openProductionModal(item = null) {
  if (!els.productionModal) return;
  populateProjectSelect(els.productionProjectInput, item ? item.projectId : appState.projects[0]?.id || "");
  els.productionModalTitle.textContent = item ? "Editar Producción" : "Nueva Producción";
  els.productionIdInput.value = item ? item.id : "";
  els.productionTitleInput.value = item ? item.title : "";
  els.productionAssigneeInput.value = item ? item.assignee : currentProfile.username || "lvelasquez";
  els.productionQtyInput.value = item ? String(item.quantity ?? 1) : "1";
  els.productionDateInput.value = item ? item.date || TODAY_ISO : TODAY_ISO;
  els.productionStatusInput.value = item ? item.status : "en-progreso";
  els.productionModal.style.display = "flex";
}

function closeProductionModal() {
  if (els.productionModal) els.productionModal.style.display = "none";
}

function openTakeoffModal(item = null) {
  if (!els.takeoffModal) return;
  populateProjectSelect(els.takeoffProjectInput, item ? item.projectId : appState.projects[0]?.id || "");
  els.takeoffModalTitle.textContent = item ? "Editar Ítem Take Off" : "Nuevo Ítem Take Off";
  els.takeoffIdInput.value = item ? item.id : "";
  els.takeoffConceptInput.value = item ? item.title : "";
  els.takeoffAssigneeInput.value = item ? item.assignee : currentProfile.username || "gcarmonat";
  els.takeoffQtyInput.value = item ? String(item.quantity ?? 1) : "1";
  els.takeoffUnitInput.value = item ? item.unit || "und" : "und";
  els.takeoffStatusInput.value = item ? item.status : "pendiente";
  els.takeoffModal.style.display = "flex";
}

function closeTakeoffModal() {
  if (els.takeoffModal) els.takeoffModal.style.display = "none";
}

// Acciones globales
window.editProject = function (id) {
  const found = appState.projects.find((p) => p.id === id);
  if (found) openProjectModal(found);
};

window.deleteProject = async function (id) {
  if (!canManageProjects()) return;
  appState.projects = appState.projects.filter((p) => p.id !== id);
  appState.tasks = appState.tasks.filter((t) => t.projectId !== id);
  logActivity(`${currentProfile.username} eliminó un proyecto.`);
  renderWorkspace();
  await saveStateToSupabase();
};

window.editTask = function (id) {
  const found = appState.tasks.find((t) => t.id === id);
  if (found) openTaskModal(found);
};

window.deleteTask = async function (id) {
  appState.tasks = appState.tasks.filter((t) => t.id !== id);
  logActivity(`${currentProfile.username} eliminó una tarea.`);
  renderWorkspace();
  await saveStateToSupabase();
};

window.editActivityItem = function (id) {
  const found = appState.activities.find((a) => a.id === id);
  if (found) openActivityModal(found);
};

window.deleteActivityItem = async function (id) {
  appState.activities = appState.activities.filter((a) => a.id !== id);
  logActivity(`${currentProfile.username} eliminó una actividad.`);
  renderWorkspace();
  await saveStateToSupabase();
};

window.editProductionItem = function (id) {
  const found = appState.productions.find((p) => p.id === id);
  if (found) openProductionModal(found);
};

window.deleteProductionItem = async function (id) {
  appState.productions = appState.productions.filter((p) => p.id !== id);
  logActivity(`${currentProfile.username} eliminó una producción.`);
  renderWorkspace();
  await saveStateToSupabase();
};

window.editTakeoffItem = function (id) {
  const found = appState.takeoffs.find((t) => t.id === id);
  if (found) openTakeoffModal(found);
};

window.deleteTakeoffItem = async function (id) {
  appState.takeoffs = appState.takeoffs.filter((t) => t.id !== id);
  logActivity(`${currentProfile.username} eliminó un ítem de Take Off.`);
  renderWorkspace();
  await saveStateToSupabase();
};

function exportToExcel() {
  if (!window.XLSX) {
    showBanner("La librería de Excel no se cargó.");
    return;
  }
  const wb = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(appState.projects), "Proyectos");
  window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(appState.tasks), "Tareas");
  window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(appState.activities), "Actividades");
  window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(appState.productions), "Producciones");
  window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(appState.takeoffs), "TakeOff");
  window.XLSX.writeFile(wb, "TEAM5_Workspace_Completo.xlsx");
  logActivity(`${currentProfile.username} exportó el reporte completo a Excel.`);
  renderWorkspace();
}

function bindEvents() {
  if (els.loginForm) {
    els.loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearLoginError();

      if (!supabaseClient) {
        showLoginError("No se pudo inicializar el cliente de Supabase.");
        return;
      }

      const email = resolveEmailFromInput(els.loginUser?.value);
      const password = String(els.loginPass?.value || "");

      if (!email || !password) {
        showLoginError("Ingresa tu usuario y contraseña.");
        return;
      }

      if (els.loginSubmitBtn) {
        els.loginSubmitBtn.disabled = true;
        els.loginSubmitBtn.textContent = "Ingresando...";
      }

      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

        if (error) {
          showLoginError(error.message || "Credenciales inválidas.");
          return;
        }

        if (data?.session) {
          currentSession = data.session;
          currentProfile = resolveProfileFromUser(data.session.user);
          showAppView();
          await loadStateFromSupabase();
          renderWorkspace();
        }
      } catch (err) {
        showLoginError("Ocurrió un error al intentar iniciar sesión.");
        console.error(err);
      } finally {
        if (els.loginSubmitBtn) {
          els.loginSubmitBtn.disabled = false;
          els.loginSubmitBtn.textContent = "Entrar al Workspace";
        }
      }
    });
  }

  if (els.logoutBtn) {
    els.logoutBtn.addEventListener("click", async () => {
      if (supabaseClient) {
        await supabaseClient.auth.signOut();
      }
      currentSession = null;
      showLoginView();
    });
  }

  els.navTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      if (tab.dataset.view) switchView(tab.dataset.view);
    });
  });

  [els.filterStatus, els.filterMember, els.searchWorkspace].forEach((input) => {
    if (input) {
      input.addEventListener("input", renderWorkspace);
      input.addEventListener("change", renderWorkspace);
    }
  });

  if (els.resetFiltersBtn) {
    els.resetFiltersBtn.addEventListener("click", () => {
      if (els.filterStatus) els.filterStatus.value = "all";
      if (els.filterMember) els.filterMember.value = "all";
      if (els.searchWorkspace) els.searchWorkspace.value = "";
      renderWorkspace();
    });
  }

  if (els.syncNowBtn) {
    els.syncNowBtn.addEventListener("click", async () => {
      await loadStateFromSupabase();
      renderWorkspace();
    });
  }

  if (els.exportExcelBtn) els.exportExcelBtn.addEventListener("click", exportToExcel);
  if (els.downloadReportExcelBtn) els.downloadReportExcelBtn.addEventListener("click", exportToExcel);

  // Proyecto
  if (els.openNewProjectModalBtn) els.openNewProjectModalBtn.addEventListener("click", () => openProjectModal(null));
  if (els.closeProjectModalBtn) els.closeProjectModalBtn.addEventListener("click", closeProjectModal);
  if (els.cancelProjectModalBtn) els.cancelProjectModalBtn.addEventListener("click", closeProjectModal);
  if (els.projectForm) {
    els.projectForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!canManageProjects()) return;
      const id = els.projectIdInput.value || `proj-${Date.now()}`;
      const idx = appState.projects.findIndex((p) => p.id === id);
      const item = {
        id,
        name: els.projectNameInput.value.trim(),
        description: els.projectDescInput.value.trim(),
        owner: els.projectOwnerInput.value,
        status: els.projectStatusInput.value
      };
      if (idx >= 0) {
        appState.projects[idx] = item;
        logActivity(`${currentProfile.username} actualizó el proyecto "${item.name}".`);
      } else {
        appState.projects.unshift(item);
        logActivity(`${currentProfile.username} creó el proyecto "${item.name}".`);
      }
      closeProjectModal();
      renderWorkspace();
      await saveStateToSupabase();
    });
  }

  // Tarea
  if (els.openNewTaskModalBtn) els.openNewTaskModalBtn.addEventListener("click", () => openTaskModal(null));
  if (els.closeTaskModalBtn) els.closeTaskModalBtn.addEventListener("click", closeTaskModal);
  if (els.cancelTaskModalBtn) els.cancelTaskModalBtn.addEventListener("click", closeTaskModal);
  if (els.taskForm) {
    els.taskForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = els.taskIdInput.value || `task-${Date.now()}`;
      const idx = appState.tasks.findIndex((t) => t.id === id);
      const item = {
        id,
        title: els.taskTitleInput.value.trim(),
        projectId: els.taskProjectInput.value,
        assignee: els.taskAssigneeInput.value,
        priority: els.taskPriorityInput.value,
        status: els.taskStatusInput.value
      };
      if (idx >= 0) {
        appState.tasks[idx] = item;
        logActivity(`${currentProfile.username} actualizó la tarea "${item.title}".`);
      } else {
        appState.tasks.unshift(item);
        logActivity(`${currentProfile.username} creó la tarea "${item.title}".`);
      }
      closeTaskModal();
      renderWorkspace();
      await saveStateToSupabase();
    });
  }

  // Actividad
  if (els.openNewActivityModalBtn) els.openNewActivityModalBtn.addEventListener("click", () => openActivityModal(null));
  if (els.closeActivityModalBtn) els.closeActivityModalBtn.addEventListener("click", closeActivityModal);
  if (els.cancelActivityModalBtn) els.cancelActivityModalBtn.addEventListener("click", closeActivityModal);
  if (els.activityForm) {
    els.activityForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = els.activityIdInput.value || `actv-${Date.now()}`;
      const idx = appState.activities.findIndex((a) => a.id === id);
      const item = {
        id,
        title: els.activityTitleInput.value.trim(),
        projectId: els.activityProjectInput.value,
        assignee: els.activityAssigneeInput.value,
        date: els.activityDateInput.value || TODAY_ISO,
        status: els.activityStatusInput.value
      };
      if (idx >= 0) {
        appState.activities[idx] = item;
        logActivity(`${currentProfile.username} actualizó la actividad "${item.title}".`);
      } else {
        appState.activities.unshift(item);
        logActivity(`${currentProfile.username} creó la actividad "${item.title}".`);
      }
      closeActivityModal();
      renderWorkspace();
      await saveStateToSupabase();
    });
  }

  // Producción
  if (els.openNewProductionModalBtn) els.openNewProductionModalBtn.addEventListener("click", () => openProductionModal(null));
  if (els.closeProductionModalBtn) els.closeProductionModalBtn.addEventListener("click", closeProductionModal);
  if (els.cancelProductionModalBtn) els.cancelProductionModalBtn.addEventListener("click", closeProductionModal);
  if (els.productionForm) {
    els.productionForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = els.productionIdInput.value || `prod-${Date.now()}`;
      const idx = appState.productions.findIndex((p) => p.id === id);
      const item = {
        id,
        title: els.productionTitleInput.value.trim(),
        projectId: els.productionProjectInput.value,
        assignee: els.productionAssigneeInput.value,
        quantity: Number(els.productionQtyInput.value) || 0,
        date: els.productionDateInput.value || TODAY_ISO,
        status: els.productionStatusInput.value
      };
      if (idx >= 0) {
        appState.productions[idx] = item;
        logActivity(`${currentProfile.username} actualizó la producción "${item.title}".`);
      } else {
        appState.productions.unshift(item);
        logActivity(`${currentProfile.username} registró la producción "${item.title}".`);
      }
      closeProductionModal();
      renderWorkspace();
      await saveStateToSupabase();
    });
  }

  // Take Off
  if (els.openNewTakeoffModalBtn) els.openNewTakeoffModalBtn.addEventListener("click", () => openTakeoffModal(null));
  if (els.closeTakeoffModalBtn) els.closeTakeoffModalBtn.addEventListener("click", closeTakeoffModal);
  if (els.cancelTakeoffModalBtn) els.cancelTakeoffModalBtn.addEventListener("click", closeTakeoffModal);
  if (els.takeoffForm) {
    els.takeoffForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = els.takeoffIdInput.value || `to-${Date.now()}`;
      const idx = appState.takeoffs.findIndex((t) => t.id === id);
      const item = {
        id,
        title: els.takeoffConceptInput.value.trim(),
        projectId: els.takeoffProjectInput.value,
        assignee: els.takeoffAssigneeInput.value,
        quantity: Number(els.takeoffQtyInput.value) || 0,
        unit: els.takeoffUnitInput.value.trim() || "und",
        date: TODAY_ISO,
        status: els.takeoffStatusInput.value
      };
      if (idx >= 0) {
        appState.takeoffs[idx] = item;
        logActivity(`${currentProfile.username} actualizó el Take Off "${item.title}".`);
      } else {
        appState.takeoffs.unshift(item);
        logActivity(`${currentProfile.username} agregó el Take Off "${item.title}".`);
      }
      closeTakeoffModal();
      renderWorkspace();
      await saveStateToSupabase();
    });
  }
}

async function initAuthAndApp() {
  bindEvents();
  switchView("resumenView");

  if (!supabaseClient) {
    showLoginView();
    showLoginError("No se cargó el SDK de Supabase.");
    return;
  }

  try {
    const { data, error } = await supabaseClient.auth.getSession();
    if (!error && data?.session) {
      currentSession = data.session;
      currentProfile = resolveProfileFromUser(data.session.user);
      showAppView();
      await loadStateFromSupabase();
      renderWorkspace();
    } else {
      showLoginView();
    }
  } catch (err) {
    console.warn("Error verificando sesión inicial:", err);
    showLoginView();
  }

  supabaseClient.auth.onAuthStateChange(async (_event, session) => {
    if (session) {
      currentSession = session;
      currentProfile = resolveProfileFromUser(session.user);
      showAppView();
      await loadStateFromSupabase();
      renderWorkspace();
    } else {
      currentSession = null;
      showLoginView();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAuthAndApp);
} else {
  initAuthAndApp();
}
