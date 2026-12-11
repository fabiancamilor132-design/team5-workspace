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
      description: "Proyecto con Take Off en Excel, actividades internas y producciones con pedido, oferta y archivos Excel.",
      owner: "asilva",
      status: "en-progreso",
      takeoffExcelName: "TakeOff_1401_Brickell.xlsx",
      takeoffExcelRowsCount: 2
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
    }
  ],
  activities: [
    {
      id: "actv-1",
      title: "Revisión de planos y alcance inicial del proyecto",
      projectId: "proj-1",
      assignee: "asilva",
      date: TODAY_ISO,
      status: "en-progreso"
    },
    {
      id: "actv-2",
      title: "Coordinación de programación de producción",
      projectId: "proj-1",
      assignee: "valery.z",
      date: TODAY_ISO,
      status: "pendiente"
    }
  ],
  productions: [
    {
      id: "prod-1",
      title: "Producción Lote 01 - Fachada",
      projectId: "proj-1",
      orderNumber: "PED-2026-001",
      offer: "OF-1401-A",
      date: TODAY_ISO,
      quantity: 24,
      assignee: "lvelasquez",
      status: "en-progreso",
      scheduleFabFile: "Schedule_Fab_Lote01.xlsx",
      reinforcementsFile: "Refuerzos_Lote01.xlsx",
      sheetsFile: "",
      glassFile: "Vidrios_Lote01.xlsx"
    }
  ],
  takeoffs: [
    {
      id: "to-1",
      title: "Módulo de fachada tipo A",
      projectId: "proj-1",
      assignee: "gcarmonat",
      quantity: 120,
      unit: "und",
      sourceFile: "TakeOff_1401_Brickell.xlsx",
      status: "en-progreso"
    },
    {
      id: "to-2",
      title: "Acristalamiento perimetral",
      projectId: "proj-1",
      assignee: "gcarmonat",
      quantity: 340.5,
      unit: "m2",
      sourceFile: "TakeOff_1401_Brickell.xlsx",
      status: "pendiente"
    }
  ],
  activity: [
    {
      id: "act-1",
      text: "Workspace TEAM 5 configurado: Take Off Excel en Proyecto, Actividades dentro de Proyecto, Producciones con Pedido/Oferta/Fecha y Resumen por Proyecto y Producción.",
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
  statTotalProductions: document.getElementById("statTotalProductions"),
  statTotalActivities: document.getElementById("statTotalActivities"),
  statTotalTakeoffs: document.getElementById("statTotalTakeoffs"),
  statActiveTasks: document.getElementById("statActiveTasks"),
  statMembers: document.getElementById("statMembers"),

  filterProject: document.getElementById("filterProject"),
  filterStatus: document.getElementById("filterStatus"),
  filterMember: document.getElementById("filterMember"),
  searchWorkspace: document.getElementById("searchWorkspace"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),

  syncStatusText: document.getElementById("syncStatusText"),
  syncNowBtn: document.getElementById("syncNowBtn"),
  exportExcelBtn: document.getElementById("exportExcelBtn"),
  downloadReportExcelBtn: document.getElementById("downloadReportExcelBtn"),

  workspaceBanner: document.getElementById("workspaceBanner"),

  // Resumen
  resumenProjectSelect: document.getElementById("resumenProjectSelect"),
  resumenTaskProgress: document.getElementById("resumenTaskProgress"),
  resumenTaskDetail: document.getElementById("resumenTaskDetail"),
  resumenProductionsCount: document.getElementById("resumenProductionsCount"),
  resumenProductionUnits: document.getElementById("resumenProductionUnits"),
  resumenTakeoffQty: document.getElementById("resumenTakeoffQty"),
  resumenExcelFilesCount: document.getElementById("resumenExcelFilesCount"),
  resumenByProjectBody: document.getElementById("resumenByProjectBody"),
  resumenByProductionBody: document.getElementById("resumenByProductionBody"),
  resumenRemindersList: document.getElementById("resumenRemindersList"),
  activityLogList: document.getElementById("activityLogList"),

  // Proyectos
  openNewProjectModalBtn: document.getElementById("openNewProjectModalBtn"),
  projectsList: document.getElementById("projectsList"),

  // Tareas
  openNewTaskModalBtn: document.getElementById("openNewTaskModalBtn"),
  tasksTableBody: document.getElementById("tasksTableBody"),

  // Equipo y Reportes
  membersGrid: document.getElementById("membersGrid"),
  reportSummaryCounts: document.getElementById("reportSummaryCounts"),

  // Modal Proyecto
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
  projectTakeoffExcelInput: document.getElementById("projectTakeoffExcelInput"),
  projectTakeoffPreview: document.getElementById("projectTakeoffPreview"),

  // Modal Producción
  productionModal: document.getElementById("productionModal"),
  productionModalTitle: document.getElementById("productionModalTitle"),
  closeProductionModalBtn: document.getElementById("closeProductionModalBtn"),
  cancelProductionModalBtn: document.getElementById("cancelProductionModalBtn"),
  productionForm: document.getElementById("productionForm"),
  productionIdInput: document.getElementById("productionIdInput"),
  productionProjectIdInput: document.getElementById("productionProjectIdInput"),
  productionTitleInput: document.getElementById("productionTitleInput"),
  productionOrderNumberInput: document.getElementById("productionOrderNumberInput"),
  productionOfferInput: document.getElementById("productionOfferInput"),
  productionDateInput: document.getElementById("productionDateInput"),
  productionQtyInput: document.getElementById("productionQtyInput"),
  productionAssigneeInput: document.getElementById("productionAssigneeInput"),
  productionStatusInput: document.getElementById("productionStatusInput"),
  prodScheduleFabFile: document.getElementById("prodScheduleFabFile"),
  prodScheduleFabMeta: document.getElementById("prodScheduleFabMeta"),
  prodReinforcementsFile: document.getElementById("prodReinforcementsFile"),
  prodReinforcementsMeta: document.getElementById("prodReinforcementsMeta"),
  prodSheetsFile: document.getElementById("prodSheetsFile"),
  prodSheetsMeta: document.getElementById("prodSheetsMeta"),
  prodGlassFile: document.getElementById("prodGlassFile"),
  prodGlassMeta: document.getElementById("prodGlassMeta"),

  // Modal Actividad
  activityModal: document.getElementById("activityModal"),
  activityModalTitle: document.getElementById("activityModalTitle"),
  closeActivityModalBtn: document.getElementById("closeActivityModalBtn"),
  cancelActivityModalBtn: document.getElementById("cancelActivityModalBtn"),
  activityForm: document.getElementById("activityForm"),
  activityIdInput: document.getElementById("activityIdInput"),
  activityProjectIdInput: document.getElementById("activityProjectIdInput"),
  activityTitleInput: document.getElementById("activityTitleInput"),
  activityAssigneeInput: document.getElementById("activityAssigneeInput"),
  activityDateInput: document.getElementById("activityDateInput"),
  activityStatusInput: document.getElementById("activityStatusInput"),

  // Modal Tarea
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
  taskStatusInput: document.getElementById("taskStatusInput")
};

let currentSession = null;
let currentProfile = { username: "invitado", name: "Usuario", role: "integrante", email: "" };
let appState = cloneState(DEFAULT_STATE);
let isRendering = false;

// Estado temporal al subir archivos Excel en modales
let pendingProjectTakeoffRows = null;
let pendingProjectTakeoffFileName = "";
let pendingProdFiles = {
  scheduleFabFile: "",
  reinforcementsFile: "",
  sheetsFile: "",
  glassFile: ""
};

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
  if (appState.activity.length > 60) {
    appState.activity = appState.activity.slice(0, 60);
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

// Lectura de archivos Excel (.xlsx / .xls / .csv) con SheetJS
function parseExcelFile(file) {
  return new Promise((resolve, reject) => {
    if (!window.XLSX) {
      reject(new Error("Librería XLSX no disponible."));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = window.XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rows = window.XLSX.utils.sheet_to_json(worksheet, { defval: "" });
        resolve(rows);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Error leyendo archivo Excel."));
    reader.readAsArrayBuffer(file);
  });
}

function mapRowsToTakeoffItems(rows, projectId, fileName, assignee) {
  return rows
    .map((r, idx) => {
      const concept =
        r.Concepto || r.concepto || r.Item || r.item || r.Descripción || r.Descripcion || r.Nombre || r.nombre ||
        Object.values(r)[0] || `Ítem Excel #${idx + 1}`;
      const rawQty =
        r.Cantidad || r.cantidad || r.Qty || r.qty || r.Total || r.total || 1;
      const qty = Number(String(rawQty).replace(",", "."));
      const unit =
        r.Unidad || r.unidad || r.Unit || r.unit || r.UM || "und";
      return {
        id: `to-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        title: String(concept).trim(),
        projectId,
        assignee: String(r.Responsable || r.responsable || assignee || currentProfile.username || "admin").trim(),
        quantity: Number.isFinite(qty) ? qty : 1,
        unit: String(unit).trim() || "und",
        sourceFile: fileName,
        status: "pendiente"
      };
    })
    .filter((item) => item.title.length > 0);
}

function syncProjectSelects() {
  const projOptions = appState.projects
    .map((p) => `<option value="${escapeAttr(p.id)}">${escapeHtml(p.name)}</option>`)
    .join("");

  if (els.filterProject) {
    const prev = els.filterProject.value || "all";
    els.filterProject.innerHTML = `<option value="all">Todos los proyectos</option>${projOptions}`;
    els.filterProject.value = appState.projects.some((p) => p.id === prev) ? prev : "all";
  }

  if (els.resumenProjectSelect) {
    const prevR = els.resumenProjectSelect.value || "all";
    els.resumenProjectSelect.innerHTML = `<option value="all">Todos los proyectos</option>${projOptions}`;
    els.resumenProjectSelect.value = appState.projects.some((p) => p.id === prevR) ? prevR : "all";
  }

  if (els.taskProjectInput) {
    const prevT = els.taskProjectInput.value || appState.projects[0]?.id || "";
    els.taskProjectInput.innerHTML = projOptions || `<option value="">Sin proyecto</option>`;
    if (prevT) els.taskProjectInput.value = prevT;
  }
}

function getFilteredWorkspace() {
  const projFilter = els.filterProject ? els.filterProject.value : "all";
  const statusFilter = els.filterStatus ? els.filterStatus.value : "all";
  const memberFilter = els.filterMember ? els.filterMember.value : "all";
  const query = String(els.searchWorkspace ? els.
