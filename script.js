const STORAGE_KEY = "team5_workspace_v5";

// CONFIGURA AQUÍ TU PROYECTO DE SUPABASE
const SUPABASE_URL = "https://lhrdwgrhzmeumtzywhqq.supabase.co";
// Pega aquí tu Publishable key COMPLETA desde Settings -> API Keys (en la captura aparece truncada al final)
const SUPABASE_ANON_KEY = "sb_publishable_cpZwwPc4HuhuxjIchTRlhA_-jVxe_ev";

const supabaseClient =
  window.supabase &&
  SUPABASE_URL &&
  !SUPABASE_URL.startsWith("TU_") &&
  SUPABASE_ANON_KEY &&
  !SUPABASE_ANON_KEY.startsWith("TU_") &&
  !SUPABASE_ANON_KEY.startsWith("PEGA_AQUI_")
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const ROLE_PERMISSIONS = {
  Administrador: {
    canManageRoles: true,
    canManageProjects: true,
    canDeleteProjects: true,
    canManageProductions: true,
    canDeleteProductions: true,
    canUploadExcel: true,
    canManageActivitiesAndTasks: true
  },
  Leader: {
    canManageRoles: false,
    canManageProjects: true,
    canDeleteProjects: false,
    canManageProductions: true,
    canDeleteProductions: false,
    canUploadExcel: true,
    canManageActivitiesAndTasks: true
  },
  Integrante: {
    canManageRoles: false,
    canManageProjects: false,
    canDeleteProjects: false,
    canManageProductions: false,
    canDeleteProductions: false,
    canUploadExcel: true,
    canManageActivitiesAndTasks: true
  }
};

const EXCEL_SLOTS = [
  { key: "fab", label: "Schedule de fab", required: true, hint: "Obligatorio — Programación de fabricación" },
  { key: "refuerzos", label: "Refuerzos", required: false, hint: "Opcional — Schedule de refuerzos" },
  { key: "laminas", label: "Láminas", required: false, hint: "Opcional — Detalle de láminas" },
  { key: "vidrios", label: "Vidrios", required: false, hint: "Opcional — Detalle de vidrios" },
  { key: "general", label: "General", required: false, hint: "Opcional — Consolidado general de producción" }
];

const initialState = {
  activeTab: "proyectos",
  selectedProjectId: "proj-brickell",
  currentUser: {
    id: "default-admin",
    usuario: "admin",
    nombre: "Administrador General",
    rol: "Administrador"
  },
  supabaseUsers: [],
  filters: {
    status: "ALL",
    owner: "ALL",
    search: ""
  },
  team: [
    { id: "u1", name: "asilva", fullName: "Andrés Silva", role: "Jefe de Proyectos", area: "Proyectos", rol: "Leader" },
    { id: "u2", name: "mrojas", fullName: "María Rojas", role: "Coordinadora de Producción", area: "Producción", rol: "Leader" },
    { id: "u3", name: "cgarcia", fullName: "Carlos García", role: "Ingeniero Take Off", area: "Estimación / Take Off", rol: "Integrante" },
    { id: "u4", name: "lperez", fullName: "Laura Pérez", role: "Analista de Vidrios & Láminas", area: "Compras / Materiales", rol: "Integrante" },
    { id: "u5", name: "dmendoza", fullName: "Diego Mendoza", role: "Supervisor de Planta", area: "Fabricación", rol: "Integrante" },
    { id: "u6", name: "jtorres", fullName: "Juliana Torres", role: "Control de Calidad", area: "Calidad", rol: "Integrante" }
  ],
  projects: [
    {
      id: "proj-brickell",
      name: "1401 BRICKELL SANTANDER",
      status: "En-Progreso",
      owner: "asilva",
      description: "Proyecto principal del equipo con control de tareas, actividades, producciones y take off.",
      takeOffFile: {
        fileName: "TakeOff_1401_Brickell_Santander_Rev02.xlsx",
        sheetName: "TakeOff_Principal",
        uploadedAt: "2026-12-08 09:30",
        uploadedBy: "cgarcia",
        rowsCount: 3,
        summaryMetric: "3 ítems · 412.5 m² / 184 und ref.",
        items: [
          { code: "TO-001", description: "Sistema Curtain Wall Fachada Norte", unit: "m2", qty: 245.0, remarks: "Perfil anodizado + vidrio laminado" },
          { code: "TO-002", description: "Puertas Corredizas Balcón Torre A", unit: "und", qty: 36, remarks: "Incluye refuerzo estructural" },
          { code: "TO-003", description: "Barandas y Láminas Perimetrales", unit: "m2", qty: 167.5, remarks: "Acabado mate especial" }
        ]
      },
      activities: [
        { id: "act-1", title: "Revisión de planos arquitectónicos y cotización", owner: "asilva", status: "Completado", dueDate: "2026-12-05" },
        { id: "act-2", title: "Validación de Take Off y liberación de 1ra producción", owner: "cgarcia", status: "En-Progreso", dueDate: "2026-12-14" }
      ],
      tasks: [
        { id: "tsk-1", title: "Confirmar entrega de vidrios con proveedor", owner: "lperez", status: "En-Progreso", priority: "Alta", dueDate: "2026-12-16" },
        { id: "tsk-2", title: "Verificar plantillas de corte Schedule Fab", owner: "dmendoza", status: "Pendiente", priority: "Media", dueDate: "2026-12-17" }
      ],
      productions: [
        {
          id: "prod-101",
          orderNumber: "PED-2026-0418",
          offerNumber: "OFE-8891-B",
          productionDate: "2026-12-18",
          status: "En-Progreso",
          owner: "mrojas",
          notes: "Lote inicial niveles 02 al 06",
          excels: {
            fab: {
              fileName: "Fab_Schedule_PED_2026_0418.xlsx",
              sheetName: "Fab_Corte",
              uploadedAt: "2026-12-09 14:15",
              rowsCount: 24,
              summaryMetric: "24 líneas de corte/ensamble"
            },
            refuerzos: {
              fileName: "Refuerzos_PED_2026_0418.xlsx",
              sheetName: "Refuerzos",
              uploadedAt: "2026-12-09 15:00",
              rowsCount: 11,
              summaryMetric: "11 perfiles reforzados"
            },
            laminas: null,
            vidrios: {
              fileName: "Vidrios_PED_2026_0418.xlsx",
              sheetName: "Vidrios",
              uploadedAt: "2026-12-10 10:20",
              rowsCount: 18,
              summaryMetric: "18 unidades / 192.4 m²"
            },
            general: {
              fileName: "General_Prod_PED_2026_0418.xlsx",
              sheetName: "General",
              uploadedAt: "2026-12-10 16:40",
              rowsCount: 53,
              summaryMetric: "Consolidado completo"
            }
          }
        }
      ]
    }
  ]
};

function migrateProjectShape(proj) {
  return {
    ...proj,
    takeOffFile: proj.takeOffFile || null,
    activities: Array.isArray(proj.activities) ? proj.activities : [],
    tasks: Array.isArray(proj.tasks) ? proj.tasks : [],
    productions: Array.isArray(proj.productions) ? proj.productions : []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(initialState);
    const parsed = JSON.parse(raw);
    const normalizedTab = ["actividades", "producciones", "takeoff"].includes(parsed.activeTab)
      ? "proyectos"
      : (parsed.activeTab || "proyectos");
    const base = structuredClone(initialState);
    const projects = Array.isArray(parsed.projects) && parsed.projects.length
      ? parsed.projects.map(migrateProjectShape)
      : base.projects;

    return {
      ...base,
      ...parsed,
      activeTab: normalizedTab,
      currentUser: parsed.currentUser || base.currentUser,
      supabaseUsers: Array.isArray(parsed.supabaseUsers) ? parsed.supabaseUsers : [],
      projects,
      team: Array.isArray(parsed.team) && parsed.team.length ? parsed.team : base.team,
      filters: { ...base.filters, ...(parsed.filters || {}) }
    };
  } catch (e) {
    return structuredClone(initialState);
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderSidebar();
  renderSessionHeader();
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2800);
}

function getCurrentUser() {
  return state.currentUser || getStoredAuthUser() || {
    id: "guest",
    usuario: "invitado",
    nombre: "Sin sesión",
    rol: "Integrante"
  };
}

function hasPermission(permKey) {
  const user = getCurrentUser();
  const perms = ROLE_PERMISSIONS[user.rol] || ROLE_PERMISSIONS.Integrante;
  return Boolean(perms[permKey]);
}

function renderSessionHeader() {
  const u = getCurrentUser();
  const userBadge = document.getElementById("currentUserBadge");
  const roleBadge = document.getElementById("currentRoleBadge");
  if (userBadge) userBadge.textContent = `${u.usuario} (${u.nombre})`;
  if (roleBadge) roleBadge.textContent = `Rol: ${u.rol}`;
}

function getAvailableUsers() {
  if (Array.isArray(state.supabaseUsers) && state.supabaseUsers.length > 0) {
    return state.supabaseUsers;
  }
  return (state.team || []).map((m, i) => ({
    id: m.id || `u-${i}`,
    usuario: m.name,
    nombre: m.fullName,
    rol: m.rol || (i === 0 ? "Leader" : "Integrante"),
    activo: true
  }));
}

async function fetchSupabaseUsers(silent = true) {
  if (!supabaseClient) {
    if (!silent) showToast("Modo local: configura SUPABASE_URL y SUPABASE_ANON_KEY para leer de Supabase.");
    return getAvailableUsers();
  }

  const { data, error } = await supabaseClient
    .from("usuarios")
    .select("id, usuario, nombre, rol, activo")
    .eq("activo", true)
    .order("nombre", { ascending: true });

  if (error) {
    console.error("Error consultando usuarios en Supabase:", error.message);
    if (!silent) showToast("Error cargando usuarios desde Supabase.");
    return getAvailableUsers();
  }

  state.supabaseUsers = data || [];
  if (state.currentUser) {
    const match = state.supabaseUsers.find(
      u => String(u.id) === String(state.currentUser.id) || u.usuario === state.currentUser.usuario
    );
    if (match) {
      state.currentUser = {
        id: match.id,
        usuario: match.usuario,
        nombre: match.nombre,
        rol: match.rol || "Integrante"
      };
    }
  }
  saveState();
  return state.supabaseUsers;
}

async function openLogoutAndSwitchUserModal() {
  if (supabaseClient?.auth) {
    try {
      await supabaseClient.auth.signOut();
    } catch (_) {}
  }

  openModal(`
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <div>
        <h3 class="text-base font-bold text-white">Cerrar sesión / Cambiar de usuario</h3>
        <p class="text-xs text-slate-400">Selecciona uno de los usuarios disponibles en Supabase para continuar.</p>
      </div>
      <button onclick="closeModal()" class="text-slate-400 hover:text-white text-sm">✕</button>
    </div>
    <div id="switchUserList" class="space-y-2 py-2">
      <div class="text-xs text-slate-400">Cargando usuarios...</div>
    </div>
  `);

  const users = await fetchSupabaseUsers(true);
  const container = document.getElementById("switchUserList");
  if (!container) return;

  const list = users.length
    ? users
    : [initialState.currentUser, ...getAvailableUsers()];

  container.innerHTML = list.map(u => {
    const isCurrent = getCurrentUser().usuario === u.usuario;
    return `
      <div class="panel-2 p-3 flex items-center justify-between gap-3">
        <div>
          <div class="text-sm font-bold text-white">
            ${escapeHtml(u.usuario)}
            <span class="text-xs font-normal text-slate-400">(${escapeHtml(u.nombre)})</span>
          </div>
          <div class="text-xs text-sky-300 mt-0.5">Rol: <strong>${escapeHtml(u.rol || "Integrante")}</strong></div>
        </div>
        <button onclick='switchActiveUser(${JSON.stringify(u).replaceAll("'", "&#39;")})' class="px-3.5 py-1.5 rounded-lg ${isCurrent ? "bg-emerald-500 text-slate-950" : "bg-sky-500 hover:bg-sky-400 text-slate-950"} font-semibold text-xs">
          ${isCurrent ? "Activo" : "Ingresar"}
        </button>
      </div>
    `;
  }).join("");
}

function switchActiveUser(userObj) {
  state.currentUser = {
    id: userObj.id,
    usuario: userObj.usuario,
    nombre: userObj.nombre,
    rol: userObj.rol || "Integrante"
  };
  saveState();
  closeModal();
  renderWorkspace();
  showToast(`Sesión activa: ${state.currentUser.usuario} (${state.currentUser.rol}).`);
}

async function assignUserRole(userId, newRole) {
  if (!hasPermission("canManageRoles")) {
    showToast("Solo el rol Administrador puede asignar o cambiar roles.");
    renderWorkspace();
    return;
  }

  if (supabaseClient && !String(userId).startsWith("u-") && String(userId) !== "default-admin") {
    const { error } = await supabaseClient
      .from("usuarios")
      .update({ rol: newRole })
      .eq("id", userId);

    if (error) {
      console.error("Error actualizando rol en Supabase:", error.message);
      showToast("No se pudo actualizar el rol en Supabase.");
      renderWorkspace();
      return;
    }
  }

  state.supabaseUsers = (state.supabaseUsers || []).map(u =>
    String(u.id) === String(userId) ? { ...u, rol: newRole } : u
  );
  state.team = (state.team || []).map(m =>
    String(m.id) === String(userId) ? { ...m, rol: newRole } : m
  );

  if (state.currentUser && String(state.currentUser.id) === String(userId)) {
    state.currentUser.rol = newRole;
  }

  saveState();
  renderWorkspace();
  showToast(`Rol actualizado a ${newRole}.`);
}

function getSelectedProject() {
  return state.projects.find(p => p.id === state.selectedProjectId) || state.projects[0] || null;
}

function getAllProjectTasks() {
  const list = [];
  state.projects.forEach(p => {
    (p.tasks || []).forEach(t => list.push({ project: p, task: t }));
  });
  return list;
}

function matchesFilterProject(proj) {
  const { status, owner, search } = state.filters;
  if (status !== "ALL" && proj.status !== status) return false;
  if (owner !== "ALL" && proj.owner !== owner) return false;
  if (search.trim()) {
    const q = search.toLowerCase();
    const inProj = (proj.name + " " + proj.description + " " + proj.owner).toLowerCase().includes(q);
    const inProd = (proj.productions || []).some(pr =>
      (pr.orderNumber + " " + pr.offerNumber + " " + pr.productionDate).toLowerCase().includes(q)
    );
    const inAct = (proj.activities || []).some(a => a.title.toLowerCase().includes(q));
    const inTask = (proj.tasks || []).some(t => t.title.toLowerCase().includes(q));
    const inTakeOff = proj.takeOffFile && proj.takeOffFile.fileName.toLowerCase().includes(q);
    if (!inProj && !inProd && !inAct && !inTask && !inTakeOff) return false;
  }
  return true;
}

function parseUploadedExcelFile(file, slotLabel) {
  return new Promise((resolve) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[firstSheetName];
        const jsonRows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
        const rowCount = jsonRows.length;

        let sumNum = 0;
        jsonRows.forEach(r => {
          Object.values(r).forEach(val => {
            const n = parseFloat(String(val).replace(",", "."));
            if (!Number.isNaN(n) && Number.isFinite(n)) sumNum += n;
          });
        });

        resolve({
          fileName: file.name,
          sheetName: firstSheetName,
          uploadedAt: nowStr,
          rowsCount: rowCount,
          summaryMetric: rowCount > 0
            ? `${rowCount} filas (${firstSheetName}) · Suma ref: ${sumNum.toFixed(1)}`
            : `Hoja ${firstSheetName} cargada`,
          previewRows: jsonRows.slice(0, 12)
        });
      } catch (err) {
        resolve({
          fileName: file.name,
          sheetName: "Hoja1",
          uploadedAt: nowStr,
          rowsCount: 1,
          summaryMetric: `${slotLabel} adjunto (${(file.size / 1024).toFixed(1)} KB)`,
          previewRows: []
        });
      }
    };
    reader.onerror = () => {
      resolve({
        fileName: file.name,
        sheetName: "Hoja1",
        uploadedAt: nowStr,
        rowsCount: 1,
        summaryMetric: `${slotLabel} adjunto`,
        previewRows: []
      });
    };
    reader.readAsArrayBuffer(file);
  });
}

function countUploadedExcels(prod) {
  if (!prod || !prod.excels) return 0;
  return EXCEL_SLOTS.filter(s => Boolean(prod.excels[s.key])).length;
}

function renderSidebar() {
  const totalProjects = state.projects.length;
  const allTasks = getAllProjectTasks();
  const activeTasks = allTasks.filter(({ task }) => task.status !== "Completado").length;
  const totalActivities = state.projects.reduce((acc, p) => acc + (p.activities?.length || 0), 0);
  const totalProductions = state.projects.reduce((acc, p) => acc + (p.productions?.length || 0), 0);
  const totalTakeOffItems = state.projects.reduce((acc, p) => acc + (p.takeOffFile?.rowsCount || 0), 0);
  const totalMembers = getAvailableUsers().length;

  const cards = [
    { label: "Proyectos", value: totalProjects, action: () => jumpToProjectBlock(null, "sec-resumen-proyecto") },
    { label: "Tareas activas", value: activeTasks, action: () => jumpToProjectBlock(null, "sec-tareas-proyecto") },
    { label: "Actividades", value: totalActivities, action: () => jumpToProjectBlock(null, "sec-actividades-proyecto") },
    { label: "Producciones", value: totalProductions, action: () => jumpToProjectBlock(null, "sec-producciones-proyecto") },
    { label: "Take Off items", value: totalTakeOffItems, action: () => jumpToProjectBlock(null, "sec-takeoff-proyecto") },
    { label: "Miembros", value: totalMembers, action: () => switchTab("equipo") }
  ];

  window._sidebarActions = cards.map(c => c.action);

  document.getElementById("spaceStatsGrid").innerHTML = cards.map((c, idx) => `
    <button onclick="window._sidebarActions[${idx}]()" class="panel-2 p-3 text-left hover:border-sky-500/60 transition">
      <div class="text-xs text-slate-400">${c.label}</div>
      <div class="text-2xl font-bold text-white mt-1">${c.value}</div>
    </button>
  `).join("");

  const ownerSelect = document.getElementById("filterOwner");
  const currentOwnerVal = state.filters.owner;
  const users = getAvailableUsers();
  ownerSelect.innerHTML = `<option value="ALL">Todo el equipo</option>` +
    users.map(m => `<option value="${m.usuario}" ${currentOwnerVal === m.usuario ? "selected" : ""}>${m.usuario} (${m.nombre})</option>`).join("");

  document.getElementById("filterStatus").value = state.filters.status;
  document.getElementById("filterSearch").value = state.filters.search;
}

function switchTab(tab) {
  state.activeTab = tab;
  document.querySelectorAll("#topNav .nav-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  saveState();
  renderWorkspace();
}

function renderWorkspace() {
  renderSidebar();
  const container = document.getElementById("workspaceContent");
  switch (state.activeTab) {
    case "proyectos":
      container.innerHTML = renderProyectosView();
      break;
    case "resumen":
      container.innerHTML = renderResumenGeneralView();
      break;
    case "tareas":
      container.innerHTML = renderTareasView();
      break;
    case "equipo":
      container.innerHTML = renderEquipoView();
      break;
    case "reportes":
      container.innerHTML = renderReportesView();
      break;
    default:
      container.innerHTML = renderProyectosView();
  }
}

function renderProyectosView() {
  const filteredProjects = state.projects.filter(matchesFilterProject);
  const proj = getSelectedProject();
  const canManageProj = hasPermission("canManageProjects");
  const canDeleteProj = hasPermission("canDeleteProjects");

  const projectCardsHtml = filteredProjects.length
    ? filteredProjects.map(p => {
        const isSelected = proj && proj.id === p.id;
        const prodCount = (p.productions || []).length;
        const actCount = (p.activities || []).length;
        const tskCount = (p.tasks || []).length;
        const toCount = p.takeOffFile ? p.takeOffFile.rowsCount : 0;
        return `
          <div onclick="selectProject('${p.id}')" class="cursor-pointer panel-2 p-4 transition ${isSelected ? "border-sky-500 ring-1 ring-sky-500/40" : "hover:border-slate-600"}">
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-bold text-sm uppercase tracking-wide text-white leading-snug">${escapeHtml(p.name)}</h3>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30 shrink-0">
                ${escapeHtml(p.status)}
              </span>
            </div>
            <p class="text-xs text-slate-400 mt-2 line-clamp-2">${escapeHtml(p.description || "")}</p>
            <div class="text-xs text-slate-400 mt-3">
              Responsable: <strong class="text-slate-200">${escapeHtml(p.owner)}</strong>
            </div>
            <div class="flex flex-wrap gap-1.5 mt-3 text-[11px] text-slate-300">
              <span class="px-2 py-0.5 rounded bg-slate-800/90">${prodCount} Producciones</span>
              <span class="px-2 py-0.5 rounded bg-slate-800/90">${actCount} Actividades</span>
              <span class="px-2 py-0.5 rounded bg-slate-800/90">${tskCount} Tareas</span>
              <span class="px-2 py-0.5 rounded bg-slate-800/90">${toCount} Take Off</span>
            </div>
            <div class="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800/80" onclick="event.stopPropagation()">
              ${canManageProj ? `<button onclick="openProjectModal('${p.id}')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200">Editar</button>` : ""}
              ${canDeleteProj ? `<button onclick="deleteProject('${p.id}')" class="px-3 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900/70 border border-rose-800/60 text-xs font-medium text-rose-300">Eliminar</button>` : ""}
            </div>
          </div>
        `;
      }).join("")
    : `<div class="col-span-full panel-2 p-6 text-center text-sm text-slate-400">No hay proyectos que coincidan con los filtros seleccionados.</div>`;

  const stackedBlocksHtml = proj ? renderProjectStackedSections(proj) : `
    <div class="panel p-6 text-center text-slate-400 text-sm">
      Crea un proyecto con <strong>+ Nuevo Proyecto</strong> para gestionar su Resumen, Take Off, Producciones, Actividades y Tareas.
    </div>
  `;

  return `
    <div class="panel p-6 space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-bold text-white">Proyectos del Equipo 5</h1>
          <p class="text-xs text-slate-400 mt-0.5">
            Selecciona un proyecto para ver y gestionar sus secciones una debajo de otra: <strong>Resumen del Proyecto</strong>, <strong>Take Off (Excel)</strong>, <strong>Producciones</strong>, <strong>Actividades</strong> y <strong>Tareas</strong>.
          </p>
        </div>
        ${canManageProj ? `
          <button onclick="openProjectModal(null)" class="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition">
            + Nuevo Proyecto
          </button>
        ` : ""}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        ${projectCardsHtml}
      </div>
    </div>

    ${stackedBlocksHtml}
  `;
}

function renderProjectStackedSections(proj) {
  return `
    <div class="space-y-6">
      <div id="sec-resumen-proyecto" class="panel p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <div class="text-[11px] uppercase tracking-wider text-sky-400 font-semibold">Proyecto Seleccionado</div>
            <h2 class="text-lg font-bold text-white mt-0.5">Resumen del Proyecto — ${escapeHtml(proj.name)}</h2>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
            ${escapeHtml(proj.status)} · ${escapeHtml(proj.owner)}
          </span>
        </div>
        ${renderProjectSummaryContent(proj)}
      </div>

      <div id="sec-takeoff-proyecto" class="panel p-6 space-y-4">
        ${renderProjectTakeOffContent(proj)}
      </div>

      <div id="sec-producciones-proyecto" class="panel p-6 space-y-4">
        ${renderProjectProductionsContent(proj)}
      </div>

      <div id="sec-actividades-proyecto" class="panel p-6 space-y-4">
        ${renderProjectActivitiesContent(proj)}
      </div>

      <div id="sec-tareas-proyecto" class="panel p-6 space-y-4">
        ${renderProjectTasksContent(proj)}
      </div>
    </div>
  `;
}

function getScheduleSummariesForProject(proj) {
  const prods = proj.productions || [];
  const to = proj.takeOffFile;

  const takeOffSummary = to
    ? {
        key: "takeoff",
        title: "Take Off (Principal)",
        badgeClass: "badge-ok",
        statusLabel: "Cargado",
        fileName: to.fileName,
        metric: `${to.rowsCount} filas · ${to.sheetName || "Hoja1"}`,
        detail: `Cargado: ${to.uploadedAt || "-"}`
      }
    : {
        key: "takeoff",
        title: "Take Off (Principal)",
        badgeClass: "badge-req",
        statusLabel: "Pendiente",
        fileName: "Sin archivo Excel de Take Off",
        metric: "0 filas",
        detail: "Sube el Excel en la sección Take Off"
      };

  const slotSummaries = EXCEL_SLOTS.map(slot => {
    const matchedFiles = prods
      .map(pr => ({ orderNumber: pr.orderNumber, file: pr.excels?.[slot.key] }))
      .filter(x => x.file && x.file.fileName);

    const totalRows = matchedFiles.reduce((acc, x) => acc + (x.file.rowsCount || 0), 0);
    const latestFile = matchedFiles.length ? matchedFiles[matchedFiles.length - 1] : null;

    let statusLabel = slot.required ? "Pendiente (Req.)" : "Opcional / Sin cargar";
    let badgeClass = slot.required ? "badge-req" : "badge-opt";
    if (matchedFiles.length > 0) {
      statusLabel = `${matchedFiles.length} archivo(s)`;
      badgeClass = "badge-ok";
    }

    return {
      key: slot.key,
      title: slot.label,
      badgeClass,
      statusLabel,
      fileName: latestFile ? latestFile.file.fileName : "Sin archivo Excel",
      metric: matchedFiles.length > 0 ? `${totalRows} filas totales` : "0 filas",
      detail: latestFile
        ? `Último: ${latestFile.orderNumber} (${latestFile.file.summaryMetric || latestFile.file.uploadedAt || ""})`
        : slot.hint
    };
  });

  return [takeOffSummary, ...slotSummaries];
}

function renderProjectSummaryContent(proj) {
  const prods = proj.productions || [];
  const acts = proj.activities || [];
  const tasks = proj.tasks || [];
  const doneActs = acts.filter(a => a.status === "Completado").length;
  const doneTasks = tasks.filter(t => t.status === "Completado").length;
  const schedules = getScheduleSummariesForProject(proj);
  const canManageProd = hasPermission("canManageProductions");

  const prodSummaryRows = prods.length
    ? prods.map(pr => {
        const ex = pr.excels || {};
        const uploadedCount = countUploadedExcels(pr);
        return `
          <tr class="border-b border-slate-800/80 hover:bg-slate-800/30">
            <td class="py-3 px-3 font-semibold text-white">${escapeHtml(pr.orderNumber)}</td>
            <td class="py-3 px-3 text-slate-300">${escapeHtml(pr.offerNumber)}</td>
            <td class="py-3 px-3 text-slate-300">${escapeHtml(pr.productionDate)}</td>
            <td class="py-3 px-3">${renderExcelChip("Fab", ex.fab, true)}</td>
            <td class="py-3 px-3">${renderExcelChip("Refuerzos", ex.refuerzos, false)}</td>
            <td class="py-3 px-3">${renderExcelChip("Láminas", ex.laminas, false)}</td>
            <td class="py-3 px-3">${renderExcelChip("Vidrios", ex.vidrios, false)}</td>
            <td class="py-3 px-3">${renderExcelChip("General", ex.general, false)}</td>
            <td class="py-3 px-3 text-right">
              <span class="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 text-xs font-semibold">${uploadedCount}/5 Excels</span>
              ${canManageProd ? `
                <button onclick="openProductionModal('${proj.id}', '${pr.id}')" class="ml-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700">
                  Gestionar
                </button>
              ` : ""}
            </td>
          </tr>
        `;
      }).join("")
    : `<tr><td colspan="9" class="py-6 text-center text-slate-400 text-xs">Este proyecto aún no tiene producciones registradas.</td></tr>`;

  return `
    <div class="space-y-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="panel-2 p-3.5">
          <div class="text-xs text-slate-400">Take Off</div>
          <div class="text-base font-bold text-white mt-1">${proj.takeOffFile ? `${proj.takeOffFile.rowsCount} ítems` : "Sin Excel"}</div>
          <div class="text-[11px] text-slate-400 truncate">${proj.takeOffFile ? escapeHtml(proj.takeOffFile.fileName) : "Pendiente"}</div>
        </div>
        <div class="panel-2 p-3.5">
          <div class="text-xs text-slate-400">Producciones</div>
          <div class="text-base font-bold text-white mt-1">${prods.length} registradas</div>
        </div>
        <div class="panel-2 p-3.5">
          <div class="text-xs text-slate-400">Actividades</div>
          <div class="text-base font-bold text-white mt-1">${doneActs} / ${acts.length} completadas</div>
        </div>
        <div class="panel-2 p-3.5">
          <div class="text-xs text-slate-400">Tareas</div>
          <div class="text-base font-bold text-white mt-1">${doneTasks} / ${tasks.length} completadas</div>
        </div>
      </div>

      <div class="space-y-3">
        <div>
          <h3 class="text-sm font-bold text-white">Resumen por Schedule (Take Off y Schedules de Producción por separado)</h3>
          <p class="text-xs text-slate-400">Detalle independiente del <strong>Take Off</strong> y de cada schedule de producción.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          ${schedules.map((sc, idx) => `
            <div class="panel-2 p-4 space-y-2 ${idx === 0 ? "border-sky-500/70 ring-1 ring-sky-500/30" : ""}">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold ${idx === 0 ? "text-sky-300" : "text-white"}">${escapeHtml(sc.title)}</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-semibold ${sc.badgeClass}">${escapeHtml(sc.statusLabel)}</span>
              </div>
              <div class="text-xs text-slate-200 font-medium break-all">${escapeHtml(sc.fileName)}</div>
              <div class="text-[11px] text-emerald-300 font-semibold">${escapeHtml(sc.metric)}</div>
              <div class="text-[11px] text-slate-400">${escapeHtml(sc.detail)}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-white">Resumen por Producción (Estado de Excels)</h3>
            <p class="text-xs text-slate-400">Control de N° Pedido, Oferta, Fecha de Producción y archivos Excel.</p>
          </div>
          ${canManageProd ? `
            <button onclick="openProductionModal('${proj.id}', null)" class="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs">
              + Nueva Producción
            </button>
          ` : ""}
        </div>

        <div class="overflow-x-auto panel-2">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-slate-700/80 text-slate-400 bg-slate-900/60">
                <th class="py-2.5 px-3">N° Pedido</th>
                <th class="py-2.5 px-3">Oferta</th>
                <th class="py-2.5 px-3">Fecha Prod.</th>
                <th class="py-2.5 px-3">Schedule Fab</th>
                <th class="py-2.5 px-3">Refuerzos (Opc.)</th>
                <th class="py-2.5 px-3">Láminas (Opc.)</th>
                <th class="py-2.5 px-3">Vidrios (Opc.)</th>
                <th class="py-2.5 px-3">General (Opc.)</th>
                <th class="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>${prodSummaryRows}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderExcelChip(label, data, isReq) {
  if (data && data.fileName) {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium badge-ok" title="${escapeHtml(data.fileName)}">✓ ${escapeHtml(data.fileName)}</span>`;
  }
  return isReq
    ? `<span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium badge-req">Pendiente (Req.)</span>`
    : `<span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium badge-opt">Opcional (Vacío)</span>`;
}

function renderProjectTakeOffContent(proj) {
  const to = proj.takeOffFile;
  const canUpload = hasPermission("canUploadExcel");
  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-base font-bold text-white">Take Off (Excel) — ${escapeHtml(proj.name)}</h3>
          <p class="text-xs text-slate-400">Carga o actualiza aquí el archivo Excel (.xlsx / .xls / .csv) correspondiente al Take Off de este proyecto.</p>
        </div>
        ${canUpload ? `
          <label class="cursor-pointer px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition">
            Ingresar Excel Take Off
            <input type="file" accept=".xlsx,.xls,.csv" class="hidden" onchange="handleProjectTakeOffUpload('${proj.id}', this)" />
          </label>
        ` : ""}
      </div>

      ${to ? `
        <div class="panel-2 p-4 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div>
              <div class="text-xs text-slate-400">Archivo Excel activo</div>
              <div class="text-sm font-bold text-emerald-300">${escapeHtml(to.fileName)}</div>
            </div>
            <div class="text-xs text-slate-400">
              Cargado: <strong class="text-slate-200">${escapeHtml(to.uploadedAt)}</strong> ·
              Registros: <strong class="text-slate-200">${to.rowsCount}</strong>
            </div>
          </div>

          ${to.items && to.items.length ? `
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700/80 text-slate-400">
                    <th class="py-2 px-3">Código</th>
                    <th class="py-2 px-3">Descripción</th>
                    <th class="py-2 px-3">Unidad</th>
                    <th class="py-2 px-3">Cantidad</th>
                    <th class="py-2 px-3">Observaciones</th>
                  </tr>
                </thead>
                <tbody>
                  ${to.items.map(it => `
                    <tr class="border-b border-slate-800/70">
                      <td class="py-2 px-3 font-semibold text-sky-300">${escapeHtml(it.code)}</td>
                      <td class="py-2 px-3 text-white">${escapeHtml(it.description)}</td>
                      <td class="py-2 px-3 text-slate-300">${escapeHtml(it.unit)}</td>
                      <td class="py-2 px-3 text-slate-200 font-medium">${escapeHtml(String(it.qty))}</td>
                      <td class="py-2 px-3 text-slate-400">${escapeHtml(it.remarks || "")}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          ` : `
            <div class="text-xs text-slate-400">
              Archivo procesado correctamente (${to.rowsCount} filas detectadas en ${escapeHtml(to.sheetName || "Hoja1")}).
            </div>
          `}
        </div>
      ` : `
        <div class="panel-2 p-6 text-center text-xs text-slate-400">
          Aún no se ha ingresado un Excel de Take Off para este proyecto. Haz clic en <strong>Ingresar Excel Take Off</strong>.
        </div>
      `}
    </div>
  `;
}

function renderProjectProductionsContent(proj) {
  const prods = proj.productions || [];
  const canManageProd = hasPermission("canManageProductions");
  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-base font-bold text-white">Producciones — ${escapeHtml(proj.name)}</h3>
          <p class="text-xs text-slate-400">Cada producción contiene Número de Pedido, Oferta, Fecha de Producción y carga de archivos Excel.</p>
        </div>
        ${canManageProd ? `
          <button onclick="openProductionModal('${proj.id}', null)" class="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs">
            + Agregar Producción
          </button>
        ` : ""}
      </div>

      ${prods.length ? prods.map(pr => renderProductionCard(proj.id, pr)).join("") : `
        <div class="panel-2 p-6 text-center text-xs text-slate-400">
          No hay producciones creadas en este proyecto todavía.
        </div>
      `}
    </div>
  `;
}

function renderProductionCard(projectId, pr) {
  const ex = pr.excels || {};
  const canManageProd = hasPermission("canManageProductions");
  const canDeleteProd = hasPermission("canDeleteProductions");
  const canUpload = hasPermission("canUploadExcel");

  return `
    <div class="panel-2 p-4 space-y-4">
      <div class="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-800">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
          <div>
            <div class="text-[11px] text-slate-400">Número de Pedido</div>
            <div class="text-sm font-bold text-white">${escapeHtml(pr.orderNumber)}</div>
          </div>
          <div>
            <div class="text-[11px] text-slate-400">Oferta</div>
            <div class="text-sm font-semibold text-sky-300">${escapeHtml(pr.offerNumber)}</div>
          </div>
          <div>
            <div class="text-[11px] text-slate-400">Fecha de Producción</div>
            <div class="text-sm font-semibold text-slate-200">${escapeHtml(pr.productionDate)}</div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          ${canManageProd ? `<button onclick="openProductionModal('${projectId}', '${pr.id}')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200">Editar / Subir Excels</button>` : ""}
          ${canDeleteProd ? `<button onclick="deleteProduction('${projectId}', '${pr.id}')" class="px-3 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900/70 border border-rose-800/60 text-xs text-rose-300">Eliminar</button>` : ""}
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        ${EXCEL_SLOTS.map(slot => {
          const fileObj = ex[slot.key];
          return `
            <div class="p-3 rounded-lg bg-[#091120] border ${fileObj ? "border-emerald-700/50" : "border-slate-800"} flex flex-col justify-between gap-2">
              <div>
                <div class="flex items-center justify-between gap-1">
                  <span class="text-xs font-semibold text-white">${slot.label}</span>
                  <span class="text-[10px] px-1.5 py-0.5 rounded ${slot.required ? "badge-req" : "badge-opt"}">
                    ${slot.required ? "Base" : "Opcional"}
                  </span>
                </div>
                ${fileObj ? `
                  <div class="mt-2 text-[11px] text-emerald-300 font-medium break-all">${escapeHtml(fileObj.fileName)}</div>
                  <div class="text-[10px] text-slate-400 mt-0.5">${escapeHtml(fileObj.summaryMetric || `${fileObj.rowsCount || 0} filas`)}</div>
                ` : `
                  <div class="mt-2 text-[11px] text-slate-500">Sin archivo Excel</div>
                `}
              </div>
              ${canUpload ? `
                <label class="cursor-pointer mt-1 inline-flex items-center justify-center px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-slate-200 border border-slate-700 transition">
                  ${fileObj ? "Reemplazar .xlsx" : "Subir .xlsx"}
                  <input type="file" accept=".xlsx,.xls,.csv" class="hidden" onchange="handleProductionExcelUpload('${projectId}', '${pr.id}', '${slot.key}', this)" />
                </label>
              ` : ""}
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function renderProjectActivitiesContent(proj) {
  const acts = proj.activities || [];
  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-base font-bold text-white">Actividades — ${escapeHtml(proj.name)}</h3>
          <p class="text-xs text-slate-400">Actividades de avance del proyecto.</p>
        </div>
        <button onclick="openActivityModal('${proj.id}')" class="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs">
          + Nueva Actividad
        </button>
      </div>

      <div class="overflow-x-auto panel-2">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-700/80 text-slate-400 bg-slate-900/60">
              <th class="py-2.5 px-3">Actividad</th>
              <th class="py-2.5 px-3">Responsable</th>
              <th class="py-2.5 px-3">Fecha límite</th>
              <th class="py-2.5 px-3">Estado</th>
              <th class="py-2.5 px-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            ${acts.length ? acts.map(a => `
              <tr class="border-b border-slate-800/70">
                <td class="py-2.5 px-3 font-medium text-white">${escapeHtml(a.title)}</td>
                <td class="py-2.5 px-3 text-slate-300">${escapeHtml(a.owner)}</td>
                <td class="py-2.5 px-3 text-slate-300">${escapeHtml(a.dueDate || "-")}</td>
                <td class="py-2.5 px-3">
                  <select onchange="updateActivityStatus('${proj.id}', '${a.id}', this.value)" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200">
                    <option value="En-Progreso" ${a.status === "En-Progreso" ? "selected" : ""}>En-Progreso</option>
                    <option value="Completado" ${a.status === "Completado" ? "selected" : ""}>Completado</option>
                    <option value="Pendiente" ${a.status === "Pendiente" ? "selected" : ""}>Pendiente</option>
                  </select>
                </td>
                <td class="py-2.5 px-3 text-right">
                  <button onclick="deleteActivity('${proj.id}', '${a.id}')" class="px-2.5 py-1 rounded bg-rose-950/70 hover:bg-rose-900/70 text-rose-300 border border-rose-800/60">
                    Eliminar
                  </button>
                </td>
              </tr>
            `).join("") : `
              <tr><td colspan="5" class="py-6 text-center text-slate-400">No hay actividades registradas en este proyecto.</td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderProjectTasksContent(proj) {
  const tasks = proj.tasks || [];
  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-base font-bold text-white">Tareas — ${escapeHtml(proj.name)}</h3>
          <p class="text-xs text-slate-400">Tareas operativas asignadas dentro de este proyecto.</p>
        </div>
        <button onclick="openProjectTaskModal('${proj.id}')" class="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs">
          + Nueva Tarea
        </button>
      </div>

      <div class="overflow-x-auto panel-2">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-700/80 text-slate-400 bg-slate-900/60">
              <th class="py-2.5 px-3">Tarea</th>
              <th class="py-2.5 px-3">Responsable</th>
              <th class="py-2.5 px-3">Prioridad</th>
              <th class="py-2.5 px-3">Estado</th>
              <th class="py-2.5 px-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            ${tasks.length ? tasks.map(t => `
              <tr class="border-b border-slate-800/70">
                <td class="py-2.5 px-3 font-medium text-white">${escapeHtml(t.title)}</td>
                <td class="py-2.5 px-3 text-slate-300">${escapeHtml(t.owner)}</td>
                <td class="py-2.5 px-3 text-slate-300">${escapeHtml(t.priority || "Media")}</td>
                <td class="py-2.5 px-3">
                  <select onchange="updateProjectTaskStatus('${proj.id}', '${t.id}', this.value)" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200">
                    <option value="En-Progreso" ${t.status === "En-Progreso" ? "selected" : ""}>En-Progreso</option>
                    <option value="Completado" ${t.status === "Completado" ? "selected" : ""}>Completado</option>
                    <option value="Pendiente" ${t.status === "Pendiente" ? "selected" : ""}>Pendiente</option>
                  </select>
                </td>
                <td class="py-2.5 px-3 text-right">
                  <button onclick="deleteProjectTask('${proj.id}', '${t.id}')" class="px-2.5 py-1 rounded bg-rose-950/70 hover:bg-rose-900/70 text-rose-300 border border-rose-800/60">
                    Eliminar
                  </button>
                </td>
              </tr>
            `).join("") : `
              <tr><td colspan="5" class="py-6 text-center text-slate-400">No hay tareas registradas en este proyecto.</td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderResumenGeneralView() {
  const allProds = [];
  state.projects.forEach(p => {
    (p.productions || []).forEach(pr => allProds.push({ project: p, prod: pr }));
  });

  return `
    <div class="space-y-6">
      <div class="panel p-6 space-y-5">
        <div>
          <h1 class="text-xl font-bold text-white">Resumen General, por Proyecto y por Producción</h1>
          <p class="text-xs text-slate-400 mt-0.5">Vista consolidada del espacio, cada proyecto y cada producción con sus archivos Excel.</p>
        </div>

        <div class="space-y-2.5">
          <h2 class="text-sm font-bold text-sky-300">Resumen por Proyecto</h2>
          <div class="overflow-x-auto panel-2">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-700/80 text-slate-400 bg-slate-900/60">
                  <th class="py-2.5 px-3">Proyecto</th>
                  <th class="py-2.5 px-3">Responsable</th>
                  <th class="py-2.5 px-3">Estado</th>
                  <th class="py-2.5 px-3">Take Off (Excel)</th>
                  <th class="py-2.5 px-3">Actividades</th>
                  <th class="py-2.5 px-3">Tareas</th>
                  <th class="py-2.5 px-3">Producciones</th>
                  <th class="py-2.5 px-3 text-right">Ir</th>
                </tr>
              </thead>
              <tbody>
                ${state.projects.map(p => {
                  const actDone = (p.activities || []).filter(a => a.status === "Completado").length;
                  const tskDone = (p.tasks || []).filter(t => t.status === "Completado").length;
                  return `
                    <tr class="border-b border-slate-800/70">
                      <td class="py-2.5 px-3 font-semibold text-white">${escapeHtml(p.name)}</td>
                      <td class="py-2.5 px-3 text-slate-300">${escapeHtml(p.owner)}</td>
                      <td class="py-2.5 px-3 text-sky-300">${escapeHtml(p.status)}</td>
                      <td class="py-2.5 px-3 text-slate-200">${p.takeOffFile ? `${escapeHtml(p.takeOffFile.fileName)} (${p.takeOffFile.rowsCount})` : "Sin cargar"}</td>
                      <td class="py-2.5 px-3 text-slate-200">${actDone}/${(p.activities || []).length}</td>
                      <td class="py-2.5 px-3 text-slate-200">${tskDone}/${(p.tasks || []).length}</td>
                      <td class="py-2.5 px-3 text-slate-200">${(p.productions || []).length}</td>
                      <td class="py-2.5 px-3 text-right">
                        <button onclick="jumpToProjectBlock('${p.id}', 'sec-resumen-proyecto')" class="px-2.5 py-1 rounded bg-sky-500 text-slate-950 font-semibold">Abrir</button>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="space-y-2.5">
          <h2 class="text-sm font-bold text-emerald-300">Resumen por Producción (Schedule Fab, Refuerzos, Láminas, Vidrios, General)</h2>
          <div class="overflow-x-auto panel-2">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-700/80 text-slate-400 bg-slate-900/60">
                  <th class="py-2.5 px-3">Proyecto</th>
                  <th class="py-2.5 px-3">N° Pedido</th>
                  <th class="py-2.5 px-3">Oferta</th>
                  <th class="py-2.5 px-3">Fecha Prod.</th>
                  <th class="py-2.5 px-3">Schedule Fab</th>
                  <th class="py-2.5 px-3">Refuerzos</th>
                  <th class="py-2.5 px-3">Láminas</th>
                  <th class="py-2.5 px-3">Vidrios</th>
                  <th class="py-2.5 px-3">General</th>
                </tr>
              </thead>
              <tbody>
                ${allProds.length ? allProds.map(({ project: p, prod: pr }) => `
                  <tr class="border-b border-slate-800/70">
                    <td class="py-2.5 px-3 font-medium text-white">${escapeHtml(p.name)}</td>
                    <td class="py-2.5 px-3 font-semibold text-sky-300">${escapeHtml(pr.orderNumber)}</td>
                    <td class="py-2.5 px-3 text-slate-300">${escapeHtml(pr.offerNumber)}</td>
                    <td class="py-2.5 px-3 text-slate-300">${escapeHtml(pr.productionDate)}</td>
                    <td class="py-2.5 px-3">${renderExcelChip("Fab", pr.excels?.fab, true)}</td>
                    <td class="py-2.5 px-3">${renderExcelChip("Refuerzos", pr.excels?.refuerzos, false)}</td>
                    <td class="py-2.5 px-3">${renderExcelChip("Láminas", pr.excels?.laminas, false)}</td>
                    <td class="py-2.5 px-3">${renderExcelChip("Vidrios", pr.excels?.vidrios, false)}</td>
                    <td class="py-2.5 px-3">${renderExcelChip("General", pr.excels?.general, false)}</td>
                  </tr>
                `).join("") : `
                  <tr><td colspan="9" class="py-6 text-center text-slate-400">No hay producciones registradas.</td></tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderTareasView() {
  const allTasks = getAllProjectTasks();
  const selProj = getSelectedProject();
  return `
    <div class="panel p-6 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 class="text-xl font-bold text-white">Tareas por Proyecto</h1>
          <p class="text-xs text-slate-400">Todas las tareas están vinculadas a su respectivo proyecto.</p>
        </div>
        ${selProj ? `<button onclick="openProjectTaskModal('${selProj.id}')" class="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs">+ Nueva Tarea</button>` : ""}
      </div>
      <div class="space-y-2.5">
        ${allTasks.length ? allTasks.map(({ project: p, task: t }) => `
          <div class="panel-2 p-3.5 flex items-center justify-between gap-3">
            <div>
              <div class="text-sm font-semibold text-white">${escapeHtml(t.title)}</div>
              <div class="text-xs text-slate-400">Proyecto: <strong class="text-sky-300">${escapeHtml(p.name)}</strong> · Responsable: ${escapeHtml(t.owner)} · Prioridad: ${escapeHtml(t.priority || "Media")}</div>
            </div>
            <div class="flex items-center gap-2">
              <button onclick="jumpToProjectBlock('${p.id}', 'sec-tareas-proyecto')" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200">
                Ver en Proyecto
              </button>
              <span class="px-2.5 py-1 rounded text-xs font-medium bg-sky-500/15 text-sky-300 border border-sky-500/30">${escapeHtml(t.status)}</span>
            </div>
          </div>
        `).join("") : `
          <div class="panel-2 p-6 text-center text-xs text-slate-400">No hay tareas registradas en los proyectos.</div>
        `}
      </div>
    </div>
  `;
}

function renderEquipoView() {
  const users = getAvailableUsers();
  const canEditRoles = hasPermission("canManageRoles");

  return `
    <div class="panel p-6 space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 class="text-xl font-bold text-white">Equipo de Trabajo y Roles (${users.length} usuarios)</h1>
          <p class="text-xs text-slate-400">Usuarios cargados desde Supabase. Asigna roles de <strong>Administrador</strong>, <strong>Leader</strong> o <strong>Integrante</strong>.</p>
        </div>
        <button onclick="fetchSupabaseUsers(false).then(() => renderWorkspace())" class="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200">
          Recargar desde Supabase
        </button>
      </div>

      <div class="panel-2 p-4 space-y-3">
        <div class="text-xs font-bold text-white">Asignación de Roles y Permisos</div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-slate-700/80 text-slate-400 bg-slate-900/60">
                <th class="py-2 px-3">Usuario</th>
                <th class="py-2 px-3">Nombre</th>
                <th class="py-2 px-3">Rol</th>
                <th class="py-2 px-3">Permisos</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(u => {
                const rol = u.rol || "Integrante";
                const permSummary =
                  rol === "Administrador"
                    ? "Total (Proyectos, Producciones, Excels, Tareas y Roles)"
                    : rol === "Leader"
                    ? "Proyectos, Producciones, Excels, Actividades y Tareas"
                    : "Excels, Actividades y Tareas";
                return `
                  <tr class="border-b border-slate-800/70">
                    <td class="py-2.5 px-3 font-semibold text-white">${escapeHtml(u.usuario)}</td>
                    <td class="py-2.5 px-3 text-slate-300">${escapeHtml(u.nombre)}</td>
                    <td class="py-2.5 px-3">
                      <select
                        ${canEditRoles ? "" : "disabled"}
                        onchange="assignUserRole('${escapeAttr(String(u.id))}', this.value)"
                        class="input-dark"
                      >
                        ${["Administrador", "Leader", "Integrante"].map(r =>
                          `<option value="${r}" ${rol === r ? "selected" : ""}>${r}</option>`
                        ).join("")}
                      </select>
                    </td>
                    <td class="py-2.5 px-3 text-slate-400">${escapeHtml(permSummary)}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderReportesView() {
  return `
    <div class="panel p-6 space-y-4">
      <div>
        <h1 class="text-xl font-bold text-white">Reportes / Exportación Excel</h1>
        <p class="text-xs text-slate-400">Exporta el consolidado de Proyectos, Producciones (con estado de Excels) y Take Off en formato Excel (.xlsx).</p>
      </div>
      <div class="flex flex-wrap gap-3">
        <button onclick="exportWorkspaceSummaryExcel()" class="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs">
          Descargar Resumen General + Producciones (.xlsx)
        </button>
      </div>
    </div>
  `;
}

function exportWorkspaceSummaryExcel() {
  const wb = XLSX.utils.book_new();

  const projRows = state.projects.map(p => ({
    Proyecto: p.name,
    Estado: p.status,
    Responsable: p.owner,
    TakeOff_Archivo: p.takeOffFile?.fileName || "No cargado",
    TakeOff_Filas: p.takeOffFile?.rowsCount || 0,
    Actividades_Total: (p.activities || []).length,
    Tareas_Total: (p.tasks || []).length,
    Producciones_Total: (p.productions || []).length
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(projRows), "Resumen_Proyectos");

  const prodRows = [];
  state.projects.forEach(p => {
    (p.productions || []).forEach(pr => {
      prodRows.push({
        Proyecto: p.name,
        Numero_Pedido: pr.orderNumber,
        Oferta: pr.offerNumber,
        Fecha_Produccion: pr.productionDate,
        Schedule_Fab: pr.excels?.fab?.fileName || "Pendiente (Requerido)",
        Refuerzos_Opcional: pr.excels?.refuerzos?.fileName || "Opcional / Vacío",
        Laminas_Opcional: pr.excels?.laminas?.fileName || "Opcional / Vacío",
        Vidrios_Opcional: pr.excels?.vidrios?.fileName || "Opcional / Vacío",
        General_Opcional: pr.excels?.general?.fileName || "Opcional / Vacío"
      });
    });
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(prodRows.length ? prodRows : [{ Info: "Sin producciones" }]), "Resumen_Producciones");

  XLSX.writeFile(wb, "TEAM5_Resumen_Proyectos_Producciones.xlsx");
  showToast("Excel exportado correctamente.");
}

function selectProject(id) {
  state.selectedProjectId = id;
  saveState();
  renderWorkspace();
}

function jumpToProjectBlock(projectId, sectionId) {
  if (projectId) state.selectedProjectId = projectId;
  state.activeTab = "proyectos";
  saveState();
  document.querySelectorAll("#topNav .nav-btn").forEach(btn => btn.classList.toggle("active", btn.dataset.tab === "proyectos"));
  renderWorkspace();
  if (sectionId) {
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }
}

function openModal(html) {
  const backdrop = document.getElementById("modalBackdrop");
  document.getElementById("modalCard").innerHTML = html;
  backdrop.classList.remove("hidden");
  backdrop.classList.add("flex");
}

function closeModal() {
  const backdrop = document.getElementById("modalBackdrop");
  backdrop.classList.add("hidden");
  backdrop.classList.remove("flex");
}

function openProjectModal(projectId) {
  if (!hasPermission("canManageProjects")) {
    showToast("Tu rol actual no tiene permiso para crear o editar proyectos.");
    return;
  }
  const existing = projectId ? state.projects.find(p => p.id === projectId) : null;
  const users = getAvailableUsers();
  const ownerOptions = users.map(m =>
    `<option value="${m.usuario}" ${(existing?.owner || users[0]?.usuario || "asilva") === m.usuario ? "selected" : ""}>${m.usuario} (${m.nombre})</option>`
  ).join("");

  openModal(`
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <h3 class="text-base font-bold text-white">${existing ? "Editar Proyecto" : "Nuevo Proyecto"}</h3>
      <button onclick="closeModal()" class="text-slate-400 hover:text-white text-sm">✕</button>
    </div>
    <form onsubmit="saveProjectForm(event, '${existing ? existing.id : ""}')" class="space-y-3">
      <div>
        <label class="block text-xs text-slate-400 mb-1">Nombre del Proyecto *</label>
        <input name="name" required value="${existing ? escapeAttr(existing.name) : ""}" placeholder="Ej. TORRE ATLÁNTICO" class="input-dark" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs text-slate-400 mb-1">Estado</label>
          <select name="status" class="input-dark">
            ${["En-Progreso", "Planificado", "Completado", "Pausado"].map(st =>
              `<option value="${st}" ${(existing?.status || "En-Progreso") === st ? "selected" : ""}>${st}</option>`
            ).join("")}
          </select>
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Responsable</label>
          <select name="owner" class="input-dark">${ownerOptions}</select>
        </div>
      </div>
      <div>
        <label class="block text-xs text-slate-400 mb-1">Descripción</label>
        <textarea name="description" rows="2" class="input-dark">${existing ? escapeHtml(existing.description || "") : ""}</textarea>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg bg-slate-800 text-xs text-slate-300">Cancelar</button>
        <button type="submit" class="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs">Guardar Proyecto</button>
      </div>
    </form>
  `);
}

function saveProjectForm(e, projectId) {
  e.preventDefault();
  if (!hasPermission("canManageProjects")) {
    showToast("Sin permiso para guardar proyectos.");
    return;
  }
  const fd = new FormData(e.target);
  const name = fd.get("name").trim();
  const status = fd.get("status");
  const owner = fd.get("owner");
  const description = fd.get("description").trim();

  if (projectId) {
    const p = state.projects.find(item => item.id === projectId);
    if (p) {
      p.name = name;
      p.status = status;
      p.owner = owner;
      p.description = description;
    }
    showToast("Proyecto actualizado.");
  } else {
    const newProj = {
      id: "proj-" + Date.now(),
      name,
      status,
      owner,
      description,
      takeOffFile: null,
      activities: [],
      tasks: [],
      productions: []
    };
    state.projects.push(newProj);
    state.selectedProjectId = newProj.id;
    showToast("Proyecto creado.");
  }
  saveState();
  closeModal();
  renderWorkspace();
}

function deleteProject(projectId) {
  if (!hasPermission("canDeleteProjects")) {
    showToast("Solo el rol Administrador puede eliminar proyectos.");
    return;
  }
  if (state.projects.length <= 1) {
    showToast("Debe existir al menos un proyecto en el espacio.");
    return;
  }
  state.projects = state.projects.filter(p => p.id !== projectId);
  if (state.selectedProjectId === projectId) {
    state.selectedProjectId = state.projects[0].id;
  }
  saveState();
  renderWorkspace();
  showToast("Proyecto eliminado.");
}

function openProductionModal(projectId, prodId) {
  if (!hasPermission("canManageProductions")) {
    showToast("Tu rol actual no tiene permiso para gestionar producciones.");
    return;
  }
  const proj = state.projects.find(p => p.id === projectId);
  if (!proj) return;
  const existing = prodId ? (proj.productions || []).find(pr => pr.id === prodId) : null;
  const ex = existing?.excels || {};

  openModal(`
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <div>
        <h3 class="text-base font-bold text-white">${existing ? "Editar Producción y Excels" : "Nueva Producción"}</h3>
        <div class="text-xs text-slate-400">Proyecto: ${escapeHtml(proj.name)}</div>
      </div>
      <button onclick="closeModal()" class="text-slate-400 hover:text-white text-sm">✕</button>
    </div>
    <form id="prodForm" onsubmit="saveProductionForm(event, '${projectId}', '${existing ? existing.id : ""}')" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label class="block text-xs text-slate-400 mb-1">Número de Pedido *</label>
          <input name="orderNumber" required value="${existing ? escapeAttr(existing.orderNumber) : ""}" placeholder="Ej. PED-2026-0500" class="input-dark" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Oferta *</label>
          <input name="offerNumber" required value="${existing ? escapeAttr(existing.offerNumber) : ""}" placeholder="Ej. OFE-9102-A" class="input-dark" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Fecha de Producción *</label>
          <input type="date" name="productionDate" required value="${existing ? escapeAttr(existing.productionDate) : "2026-12-20"}" class="input-dark" />
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="text-xs font-bold text-white">Archivos Excel de la Producción (Schedule de fab + Opcionales)</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${EXCEL_SLOTS.map(slot => {
            const cur = ex[slot.key];
            return `
              <div class="p-3 rounded-lg bg-[#091120] border border-slate-800 space-y-1.5">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-semibold text-white">${slot.label}</span>
                  <span class="text-[10px] px-1.5 py-0.5 rounded ${slot.required ? "badge-req" : "badge-opt"}">
                    ${slot.required ? "Requerido" : "Opcional"}
                  </span>
                </div>
                <div class="text-[11px] ${cur ? "text-emerald-300" : "text-slate-500"}">
                  ${cur ? `Actual: ${escapeHtml(cur.fileName)}` : "No cargado"}
                </div>
                <input type="file" accept=".xlsx,.xls,.csv" data-slot="${slot.key}" class="block w-full text-[11px] text-slate-300 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700" />
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg bg-slate-800 text-xs text-slate-300">Cancelar</button>
        <button type="submit" class="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs">Guardar Producción</button>
      </div>
    </form>
  `);
}

async function saveProductionForm(e, projectId, prodId) {
  e.preventDefault();
  if (!hasPermission("canManageProductions")) {
    showToast("Sin permiso para guardar producciones.");
    return;
  }
  const proj = state.projects.find(p => p.id === projectId);
  if (!proj) return;
  proj.productions = proj.productions || [];

  const form = e.target;
  const fd = new FormData(form);
  const orderNumber = fd.get("orderNumber").trim();
  const offerNumber = fd.get("offerNumber").trim();
  const productionDate = fd.get("productionDate");

  const existing = prodId ? proj.productions.find(pr => pr.id === prodId) : null;
  const excels = existing ? { ...(existing.excels || {}) } : {
    fab: null, refuerzos: null, laminas: null, vidrios: null, general: null
  };

  const fileInputs = form.querySelectorAll('input[type="file"][data-slot]');
  for (const inp of fileInputs) {
    if (inp.files && inp.files[0]) {
      const slotKey = inp.dataset.slot;
      const slotMeta = EXCEL_SLOTS.find(s => s.key === slotKey);
      excels[slotKey] = await parseUploadedExcelFile(inp.files[0], slotMeta?.label || slotKey);
    }
  }

  if (existing) {
    existing.orderNumber = orderNumber;
    existing.offerNumber = offerNumber;
    existing.productionDate = productionDate;
    existing.excels = excels;
    showToast("Producción actualizada.");
  } else {
    proj.productions.push({
      id: "prod-" + Date.now(),
      orderNumber,
      offerNumber,
      productionDate,
      status: "En-Progreso",
      owner: proj.owner,
      excels
    });
    showToast("Producción creada.");
  }

  saveState();
  closeModal();
  renderWorkspace();
}

function deleteProduction(projectId, prodId) {
  if (!hasPermission("canDeleteProductions")) {
    showToast("Solo el rol Administrador puede eliminar producciones.");
    return;
  }
  const proj = state.projects.find(p => p.id === projectId);
  if (!proj) return;
  proj.productions = (proj.productions || []).filter(pr => pr.id !== prodId);
  saveState();
  renderWorkspace();
  showToast("Producción eliminada.");
}

async function handleProductionExcelUpload(projectId, prodId, slotKey, inputEl) {
  if (!hasPermission("canUploadExcel")) {
    showToast("Sin permiso para subir archivos Excel.");
    return;
  }
  if (!inputEl.files || !inputEl.files[0]) return;
  const proj = state.projects.find(p => p.id === projectId);
  const prod = proj?.productions?.find(pr => pr.id === prodId);
  if (!prod) return;

  const slotMeta = EXCEL_SLOTS.find(s => s.key === slotKey);
  const parsed = await parseUploadedExcelFile(inputEl.files[0], slotMeta?.label || slotKey);
  prod.excels = prod.excels || {};
  prod.excels[slotKey] = parsed;
  saveState();
  renderWorkspace();
  showToast(`Excel "${slotMeta?.label}" cargado en ${prod.orderNumber}.`);
}

async function handleProjectTakeOffUpload(projectId, inputEl) {
  if (!hasPermission("canUploadExcel")) {
    showToast("Sin permiso para subir Take Off.");
    return;
  }
  if (!inputEl.files || !inputEl.files[0]) return;
  const proj = state.projects.find(p => p.id === projectId);
  if (!proj) return;

  const file = inputEl.files[0];
  const parsed = await parseUploadedExcelFile(file, "Take Off");
  const mappedItems = (parsed.previewRows || []).slice(0, 12).map((r, idx) => {
    const vals = Object.values(r);
    return {
      code: String(vals[0] || `TO-${String(idx + 1).padStart(3, "0")}`),
      description: String(vals[1] || "Ítem importado de Excel"),
      unit: String(vals[2] || "und"),
      qty: vals[3] !== undefined && vals[3] !== "" ? vals[3] : 1,
      remarks: String(vals[4] || parsed.sheetName || "")
    };
  });

  proj.takeOffFile = {
    fileName: parsed.fileName,
    sheetName: parsed.sheetName,
    uploadedAt: parsed.uploadedAt,
    uploadedBy: getCurrentUser().usuario,
    rowsCount: parsed.rowsCount > 0 ? parsed.rowsCount : Math.max(1, mappedItems.length),
    items: mappedItems
  };

  saveState();
  renderWorkspace();
  showToast(`Take Off Excel "${file.name}" cargado en ${proj.name}.`);
}

function openActivityModal(projectId) {
  const proj = state.projects.find(p => p.id === projectId);
  if (!proj) return;
  const users = getAvailableUsers();
  openModal(`
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <h3 class="text-base font-bold text-white">Nueva Actividad en ${escapeHtml(proj.name)}</h3>
      <button onclick="closeModal()" class="text-slate-400 hover:text-white text-sm">✕</button>
    </div>
    <form onsubmit="saveActivityForm(event, '${projectId}')" class="space-y-3">
      <div>
        <label class="block text-xs text-slate-400 mb-1">Título de la Actividad *</label>
        <input name="title" required placeholder="Ej. Liberación de planos de fabricación" class="input-dark" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs text-slate-400 mb-1">Responsable</label>
          <select name="owner" class="input-dark">
            ${users.map(m => `<option value="${m.usuario}">${m.usuario} (${m.nombre})</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Fecha límite</label>
          <input type="date" name="dueDate" value="2026-12-18" class="input-dark" />
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg bg-slate-800 text-xs text-slate-300">Cancelar</button>
        <button type="submit" class="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs">Agregar Actividad</button>
      </div>
    </form>
  `);
}

function saveActivityForm(e, projectId) {
  e.preventDefault();
  const proj = state.projects.find(p => p.id === projectId);
  if (!proj) return;
  const fd = new FormData(e.target);
  proj.activities = proj.activities || [];
  proj.activities.push({
    id: "act-" + Date.now(),
    title: fd.get("title").trim(),
    owner: fd.get("owner"),
    dueDate: fd.get("dueDate"),
    status: "En-Progreso"
  });
  saveState();
  closeModal();
  renderWorkspace();
  showToast("Actividad agregada al proyecto.");
}

function updateActivityStatus(projectId, actId, status) {
  const proj = state.projects.find(p => p.id === projectId);
  const act = proj?.activities?.find(a => a.id === actId);
  if (act) {
    act.status = status;
    saveState();
    renderSidebar();
    showToast("Estado de actividad actualizado.");
  }
}

function deleteActivity(projectId, actId) {
  const proj = state.projects.find(p => p.id === projectId);
  if (!proj) return;
  proj.activities = (proj.activities || []).filter(a => a.id !== actId);
  saveState();
  renderWorkspace();
  showToast("Actividad eliminada.");
}

function openProjectTaskModal(projectId) {
  const proj = state.projects.find(p => p.id === projectId);
  if (!proj) return;
  const users = getAvailableUsers();
  openModal(`
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <h3 class="text-base font-bold text-white">Nueva Tarea en ${escapeHtml(proj.name)}</h3>
      <button onclick="closeModal()" class="text-slate-400 hover:text-white text-sm">✕</button>
    </div>
    <form onsubmit="saveProjectTaskForm(event, '${projectId}')" class="space-y-3">
      <div>
        <label class="block text-xs text-slate-400 mb-1">Título de la Tarea *</label>
        <input name="title" required placeholder="Ej. Confirmar despacho con logística" class="input-dark" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs text-slate-400 mb-1">Responsable</label>
          <select name="owner" class="input-dark">
            ${users.map(m => `<option value="${m.usuario}">${m.usuario} (${m.nombre})</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Prioridad</label>
          <select name="priority" class="input-dark">
            <option value="Alta">Alta</option>
            <option value="Media" selected>Media</option>
            <option value="Baja">Baja</option>
          </select>
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg bg-slate-800 text-xs text-slate-300">Cancelar</button>
        <button type="submit" class="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs">Guardar Tarea</button>
      </div>
    </form>
  `);
}

function saveProjectTaskForm(e, projectId) {
  e.preventDefault();
  const proj = state.projects.find(p => p.id === projectId);
  if (!proj) return;
  const fd = new FormData(e.target);
  proj.tasks = proj.tasks || [];
  proj.tasks.push({
    id: "tsk-" + Date.now(),
    title: fd.get("title").trim(),
    owner: fd.get("owner"),
    priority: fd.get("priority") || "Media",
    status: "En-Progreso"
  });
  saveState();
  closeModal();
  renderWorkspace();
  showToast("Tarea agregada al proyecto.");
}

function updateProjectTaskStatus(projectId, taskId, status) {
  const proj = state.projects.find(p => p.id === projectId);
  const tsk = proj?.tasks?.find(t => t.id === taskId);
  if (tsk) {
    tsk.status = status;
    saveState();
    renderSidebar();
    showToast("Estado de tarea actualizado.");
  }
}

function deleteProjectTask(projectId, taskId) {
  const proj = state.projects.find(p => p.id === projectId);
  if (!proj) return;
  proj.tasks = (proj.tasks || []).filter(t => t.id !== taskId);
  saveState();
  renderWorkspace();
  showToast("Tarea eliminada.");
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll("'", "&#39;");
}

document.querySelectorAll("#topNav .nav-btn").forEach(btn => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

document.getElementById("filterStatus").addEventListener("change", (e) => {
  state.filters.status = e.target.value;
  saveState();
  renderWorkspace();
});

document.getElementById("filterOwner").addEventListener("change", (e) => {
  state.filters.owner = e.target.value;
  saveState();
  renderWorkspace();
});

document.getElementById("filterSearch").addEventListener("input", (e) => {
  state.filters.search = e.target.value;
  saveState();
  renderWorkspace();
});

document.getElementById("btnClearFilters").addEventListener("click", () => {
  state.filters = { status: "ALL", owner: "ALL", search: "" };
  saveState();
  renderWorkspace();
  showToast("Filtros limpiados.");
});

document.getElementById("btnSyncNow").addEventListener("click", async () => {
  await fetchSupabaseUsers(false);
  saveState();
  document.getElementById("syncTimestamp").textContent = "Sincronizado: " + new Date().toLocaleTimeString();
  renderWorkspace();
  showToast("Usuarios y estado sincronizados.");
});

document.getElementById("btnResetDemo").addEventListener("click", () => {
  state = structuredClone(initialState);
  saveState();
  renderWorkspace();
  showToast("Datos iniciales restaurados.");
});

document.getElementById("btnLogout")?.addEventListener("click", logoutToLoginScreen);


const AUTH_SESSION_KEY = "team5_auth_session_v1";

function getStoredAuthUser() {
  try {
    const raw = sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.usuario) return parsed;
    return null;
  } catch (_) {
    return null;
  }
}

function setStoredAuthUser(userObj) {
  if (userObj && userObj.usuario) {
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({
      id: userObj.id,
      usuario: userObj.usuario,
      nombre: userObj.nombre || userObj.usuario,
      rol: userObj.rol || "Integrante"
    }));
  } else {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  }
}

function applyAuthGuardUI() {
  const loginScreen = document.getElementById("loginScreen");
  const appShell = document.getElementById("appShell");
  const activeAuth = getStoredAuthUser();

  if (activeAuth && activeAuth.usuario) {
    state.currentUser = {
      id: activeAuth.id,
      usuario: activeAuth.usuario,
      nombre: activeAuth.nombre || activeAuth.usuario,
      rol: activeAuth.rol || "Integrante"
    };
    if (loginScreen) loginScreen.classList.add("hidden");
    if (appShell) appShell.classList.remove("hidden");
    renderSessionHeader();
    renderWorkspace();
  } else {
    state.currentUser = null;
    if (appShell) appShell.classList.add("hidden");
    if (loginScreen) loginScreen.classList.remove("hidden");
    const uInp = document.getElementById("loginUsuario");
    const pInp = document.getElementById("loginPassword");
    const errEl = document.getElementById("loginErrorMsg");
    if (uInp) uInp.value = "";
    if (pInp) pInp.value = "";
    if (errEl) errEl.textContent = "";
  }
}

async function authenticateWithSupabase(usuarioInput, passwordInput) {
  const cleanUser = String(usuarioInput || "").trim().toLowerCase();
  const cleanPass = String(passwordInput || "");

  if (!cleanUser || !cleanPass) {
    return {
      ok: false,
      message: "Debes ingresar tu correo y contraseña."
    };
  }

  if (!supabaseClient || !supabaseClient.auth?.signInWithPassword) {
    return {
      ok: false,
      message: "Configura SUPABASE_URL y SUPABASE_ANON_KEY en script.js para validar con Supabase."
    };
  }

  const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
    email: cleanUser,
    password: cleanPass
  });

  if (authError || !authData?.user) {
    console.error("Error de Supabase Auth:", authError?.message || authError);
    return {
      ok: false,
      message: "Correo o contraseña incorrectos."
    };
  }

  const authUser = authData.user;
  let profile = null;

  try {
    const { data: byId, error: idError } = await supabaseClient
      .from("usuarios")
      .select("id, usuario, nombre, rol, activo")
      .eq("id", authUser.id)
      .maybeSingle();

    if (idError) {
      console.warn("Aviso al consultar perfil por id:", idError.message);
    }

    if (byId) {
      profile = byId;
    } else {
      const { data: byEmail, error: emailError } = await supabaseClient
        .from("usuarios")
        .select("id, usuario, nombre, rol, activo")
        .ilike("usuario", cleanUser)
        .maybeSingle();

      if (emailError) {
        console.warn("Aviso al consultar perfil por usuario:", emailError.message);
      }

      profile = byEmail || null;
    }
  } catch (profileErr) {
    console.warn("No se pudo leer el perfil en public.usuarios:", profileErr);
  }

  if (profile && profile.activo === false) {
    await supabaseClient.auth.signOut();
    return {
      ok: false,
      message: "Este usuario está inactivo en el sistema."
    };
  }

  return {
    ok: true,
    user: {
      id: profile?.id || authUser.id,
      usuario: profile?.usuario || authUser.email,
      nombre: profile?.nombre || authUser.user_metadata?.nombre || authUser.email,
      rol: profile?.rol || authUser.user_metadata?.rol || "Integrante"
    }
  };
}
  

  // Fallback opcional si usan Supabase Auth con email en el campo usuario
  if (cleanUser.includes("@") && supabaseClient.auth?.signInWithPassword) {
    const { data: authData, error: authErr } = await supabaseClient.auth.signInWithPassword({
      email: cleanUser,
      password: cleanPass
    });
    if (!authErr && authData?.user) {
      return {
        ok: true,
        user: {
          id: authData.user.id,
          usuario: authData.user.email,
          nombre: authData.user.user_metadata?.nombre || authData.user.email,
          rol: authData.user.user_metadata?.rol || "Integrante"
        }
      };
    }
  }

  return { ok: false, message: "Usuario o contraseña incorrectos." };
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const uInp = document.getElementById("loginUsuario");
  const pInp = document.getElementById("loginPassword");
  const errEl = document.getElementById("loginErrorMsg");
  const btnEl = document.getElementById("btnLoginSubmit");

  if (errEl) errEl.textContent = "";
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = "Verificando...";
  }

  const result = await authenticateWithSupabase(uInp?.value, pInp?.value);

  if (btnEl) {
    btnEl.disabled = false;
    btnEl.textContent = "Ingresar al Espacio de Trabajo";
  }

  if (!result.ok) {
    if (errEl) errEl.textContent = result.message;
    return;
  }

  setStoredAuthUser(result.user);
  state.currentUser = result.user;
  saveState();
  applyAuthGuardUI();
  showToast(`Bienvenido, ${result.user.usuario} (${result.user.rol}).`);
}

async function logoutToLoginScreen() {
  if (supabaseClient?.auth?.signOut) {
    try {
      await supabaseClient.auth.signOut();
    } catch (_) {}
  }

  setStoredAuthUser(null);
  state.currentUser = null;
  localStorage.removeItem("activeUser");
  closeModal();
  applyAuthGuardUI();
  showToast("Sesión cerrada. Ingresa usuario y contraseña.");
}

document.getElementById("loginForm")?.addEventListener("submit", handleLoginSubmit);

document.querySelectorAll("#topNav .nav-btn").forEach(btn => {
  btn.classList.toggle("active", btn.dataset.tab === (state.activeTab || "proyectos"));
});

applyAuthGuardUI();
if (getStoredAuthUser()) {
  fetchSupabaseUsers(true).then(() => {
    applyAuthGuardUI();
  });
}
