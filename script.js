const SUPABASE_URL = "https://lhrdwgrhzmeumtzywhqq.supabase.co";
// Reemplaza este valor por tu Publishable Key / anon key real de Supabase (Settings > API Keys)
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

const TEAM_MEMBERS = [
  { username: "admin", name: "Administrador General", role: "admin" },
  { username: "asilva", name: "A. Silva", role: "lider" },
  { username: "lvelasquez", name: "L. Velásquez", role: "lider" },
  { username: "david.zapata", name: "David Zapata", role: "proyecto" },
  { username: "valery.z", name: "Valery Z.", role: "proyecto" },
  { username: "gcarmonat", name: "G. Carmona T.", role: "proyecto" }
];

const DEFAULT_STATE = {
  projects: [
    {
      id: "proj-1",
      name: "Integración Workspace TEAM 5",
      description: "Autenticación con Supabase Auth y persistencia de estado en la nube.",
      owner: "admin",
      status: "en-progreso"
    },
    {
      id: "proj-2",
      name: "Seguimiento de Entregables",
      description: "Control de tareas, prioridades y reportes en Excel para el equipo.",
      owner: "asilva",
      status: "pendiente"
    }
  ],
  tasks: [
    {
      id: "task-1",
      title: "Validar acceso de usuarios en Supabase Auth",
      projectId: "proj-1",
      assignee: "asilva",
      priority: "alta",
      status: "completado"
    },
    {
      id: "task-2",
      title: "Configurar tabla team5_state y permisos",
      projectId: "proj-1",
      assignee: "admin",
      priority: "alta",
      status: "en-progreso"
    },
    {
      id: "task-3",
      title: "Revisar tablero de tareas y filtros rápidos",
      projectId: "proj-2",
      assignee: "lvelasquez",
      priority: "media",
      status: "pendiente"
    }
  ],
  activity: [
    {
      id: "act-1",
      text: "Estado inicial del workspace TEAM 5 preparado.",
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

// Referencias del DOM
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
  statCompletedTasks: document.getElementById("statCompletedTasks"),
  statMembers: document.getElementById("statMembers"),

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
  membersGrid: document.getElementById("membersGrid"),
  activityLogList: document.getElementById("activityLogList"),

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
  taskStatusInput: document.getElementById("taskStatusInput")
};

let currentSession = null;
let currentProfile = { username: "invitado", name: "Usuario", role: "proyecto", email: "" };
let appState = cloneState(DEFAULT_STATE);
let isRendering = false;

function cloneState(obj) {
  return JSON.parse(JSON.stringify(obj));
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

  let role = metaRole || foundMember?.role || "proyecto";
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
  if (appState.activity.length > 40) {
    appState.activity = appState.activity.slice(0, 40);
  }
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
      appState = {
        projects: Array.isArray(remotePayload.projects) ? remotePayload.projects : cloneState(DEFAULT_STATE.projects),
        tasks: Array.isArray(remotePayload.tasks) ? remotePayload.tasks : cloneState(DEFAULT_STATE.tasks),
        activity: Array.isArray(remotePayload.activity) ? remotePayload.activity : cloneState(DEFAULT_STATE.activity)
      };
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
    const projectObj = appState.projects.find((p) => p.id === t.projectId);
    const projectName = projectObj ? projectObj.name : "";
    const matchQuery =
      !query ||
      String(t.title || "").toLowerCase().includes(query) ||
      String(t.assignee || "").toLowerCase().includes(query) ||
      projectName.toLowerCase().includes(query);
    return matchStatus && matchMember && matchQuery;
  });

  return { filteredProjects, filteredTasks };
}

function renderWorkspace() {
  if (isRendering) return;
  isRendering = true;

  try {
    if (els.currentUserBadge) {
      els.currentUserBadge.textContent = `${currentProfile.username} (${currentProfile.name})`;
    }
    if (els.currentRoleBadge) {
      els.currentRoleBadge.textContent = `Rol: ${currentProfile.role}`;
    }

    const totalProjects = appState.projects.length;
    const completedTasks = appState.tasks.filter((t) => t.status === "completado").length;
    const activeTasks = appState.tasks.filter((t) => t.status !== "completado").length;

    if (els.statTotalProjects) els.statTotalProjects.textContent = String(totalProjects);
    if (els.statActiveTasks) els.statActiveTasks.textContent = String(activeTasks);
    if (els.statCompletedTasks) els.statCompletedTasks.textContent = String(completedTasks);
    if (els.statMembers) els.statMembers.textContent = String(TEAM_MEMBERS.length);

    const { filteredProjects, filteredTasks } = getFilteredData();

    // Renderizar proyectos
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
                <div class="item-card-actions">
                  <button type="button" class="btn btn-secondary btn-sm" onclick="editProject('${escapeAttr(proj.id)}')">Editar</button>
                  <button type="button" class="btn btn-danger btn-sm" onclick="deleteProject('${escapeAttr(proj.id)}')">Eliminar</button>
                </div>
              </div>
            </article>
          `
          )
          .join("");
      }
    }

    // Renderizar tareas
    if (els.tasksTableBody) {
      if (filteredTasks.length === 0) {
        els.tasksTableBody.innerHTML = `<tr><td colspan="6" class="muted">No hay tareas que coincidan con el filtro actual.</td></tr>`;
      } else {
        els.tasksTableBody.innerHTML = filteredTasks
          .map((task) => {
            const proj = appState.projects.find((p) => p.id === task.projectId);
            const projName = proj ? proj.name : "General";
            return `
              <tr>
                <td><strong>${escapeHtml(task.title)}</strong></td>
                <td>${escapeHtml(projName)}</td>
                <td>${escapeHtml(task.assignee)}</td>
                <td><span class="badge priority-${escapeHtml(task.priority)}">${escapeHtml(task.priority)}</span></td>
                <td><span class="badge status-${escapeHtml(task.status)}">${escapeHtml(task.status)}</span></td>
                <td>
                  <button type="button" class="btn btn-secondary btn-sm" onclick="editTask('${escapeAttr(task.id)}')">Editar</button>
                  <button type="button" class="btn btn-danger btn-sm" onclick="deleteTask('${escapeAttr(task.id)}')">Eliminar</button>
                </td>
              </tr>
            `;
          })
          .join("");
      }
    }

    // Renderizar miembros
    if (els.membersGrid) {
      els.membersGrid.innerHTML = TEAM_MEMBERS.map(
        (m) => `
          <article class="item-card">
            <div>
              <div class="item-card-header">
                <h3 class="item-card-title">${escapeHtml(m.name)}</h3>
                <span class="role-badge">${escapeHtml(m.role)}</span>
              </div>
              <p class="muted" style="margin-top:0.35rem;">Usuario: <code>${escapeHtml(m.username)}</code></p>
              <p class="muted">Correo Auth: <code>${escapeHtml(m.username)}@team5.local</code></p>
            </div>
          </article>
        `
      ).join("");
    }

    // Renderizar actividad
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

function populateTaskProjectSelect(selectedId = "") {
  if (!els.taskProjectInput) return;
  if (appState.projects.length === 0) {
    els.taskProjectInput.innerHTML = `<option value="">Sin proyecto</option>`;
    return;
  }
  els.taskProjectInput.innerHTML = appState.projects
    .map((p) => `<option value="${escapeAttr(p.id)}" ${p.id === selectedId ? "selected" : ""}>${escapeHtml(p.name)}</option>`)
    .join("");
}

function openProjectModal(project = null) {
  if (!els.projectModal) return;
  els.projectModalTitle.textContent = project ? "Editar Proyecto" : "Nuevo Proyecto";
  els.projectIdInput.value = project ? project.id : "";
  els.projectNameInput.value = project ? project.name : "";
  els.projectDescInput.value = project ? project.description || "" : "";
  els.projectOwnerInput.value = project ? project.owner : currentProfile.username || "admin";
  els.projectStatusInput.value = project ? project.status : "pendiente";
  els.projectModal.style.display = "flex";
}

function closeProjectModal() {
  if (els.projectModal) els.projectModal.style.display = "none";
}

function openTaskModal(task = null) {
  if (!els.taskModal) return;
  populateTaskProjectSelect(task ? task.projectId : appState.projects[0]?.id || "");
  els.taskModalTitle.textContent = task ? "Editar Tarea" : "Nueva Tarea";
  els.taskIdInput.value = task ? task.id : "";
  els.taskTitleInput.value = task ? task.title : "";
  els.taskAssigneeInput.value = task ? task.assignee : currentProfile.username || "asilva";
  els.taskPriorityInput.value = task ? task.priority : "media";
  els.taskStatusInput.value = task ? task.status : "pendiente";
  els.taskModal.style.display = "flex";
}

function closeTaskModal() {
  if (els.taskModal) els.taskModal.style.display = "none";
}

window.editProject = function (id) {
  const found = appState.projects.find((p) => p.id === id);
  if (found) openProjectModal(found);
};

window.deleteProject = async function (id) {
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

function exportToExcel() {
  if (!window.XLSX) {
    showBanner("La librería de Excel no se cargó.");
    return;
  }
  const wb = window.XLSX.utils.book_new();
  const wsProjects = window.XLSX.utils.json_to_sheet(appState.projects);
  const wsTasks = window.XLSX.utils.json_to_sheet(appState.tasks);
  window.XLSX.utils.book_append_sheet(wb, wsProjects, "Proyectos");
  window.XLSX.utils.book_append_sheet(wb, wsTasks, "Tareas");
  window.XLSX.writeFile(wb, "TEAM5_Workspace.xlsx");
  logActivity(`${currentProfile.username} exportó el reporte a Excel.`);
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

      if (!SUPABASE_PUBLISHABLE_KEY || SUPABASE_PUBLISHABLE_KEY.startsWith("PON_AQUI")) {
        showLoginError("Falta configurar SUPABASE_PUBLISHABLE_KEY en script.js.");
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
          els.loginSubmitBtn.textContent = "Entrar";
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

  if (els.openNewProjectModalBtn) {
    els.openNewProjectModalBtn.addEventListener("click", () => openProjectModal(null));
  }
  if (els.closeProjectModalBtn) els.closeProjectModalBtn.addEventListener("click", closeProjectModal);
  if (els.cancelProjectModalBtn) els.cancelProjectModalBtn.addEventListener("click", closeProjectModal);

  if (els.projectForm) {
    els.projectForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = els.projectIdInput.value || `proj-${Date.now()}`;
      const existingIndex = appState.projects.findIndex((p) => p.id === id);
      const projectData = {
        id,
        name: els.projectNameInput.value.trim(),
        description: els.projectDescInput.value.trim(),
        owner: els.projectOwnerInput.value,
        status: els.projectStatusInput.value
      };

      if (existingIndex >= 0) {
        appState.projects[existingIndex] = projectData;
        logActivity(`${currentProfile.username} actualizó el proyecto "${projectData.name}".`);
      } else {
        appState.projects.unshift(projectData);
        logActivity(`${currentProfile.username} creó el proyecto "${projectData.name}".`);
      }

      closeProjectModal();
      renderWorkspace();
      await saveStateToSupabase();
    });
  }

  if (els.openNewTaskModalBtn) {
    els.openNewTaskModalBtn.addEventListener("click", () => openTaskModal(null));
  }
  if (els.closeTaskModalBtn) els.closeTaskModalBtn.addEventListener("click", closeTaskModal);
  if (els.cancelTaskModalBtn) els.cancelTaskModalBtn.addEventListener("click", closeTaskModal);

  if (els.taskForm) {
    els.taskForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = els.taskIdInput.value || `task-${Date.now()}`;
      const existingIndex = appState.tasks.findIndex((t) => t.id === id);
      const taskData = {
        id,
        title: els.taskTitleInput.value.trim(),
        projectId: els.taskProjectInput.value,
        assignee: els.taskAssigneeInput.value,
        priority: els.taskPriorityInput.value,
        status: els.taskStatusInput.value
      };

      if (existingIndex >= 0) {
        appState.tasks[existingIndex] = taskData;
        logActivity(`${currentProfile.username} actualizó la tarea "${taskData.title}".`);
      } else {
        appState.tasks.unshift(taskData);
        logActivity(`${currentProfile.username} creó la tarea "${taskData.title}".`);
      }

      closeTaskModal();
      renderWorkspace();
      await saveStateToSupabase();
    });
  }
}

async function initAuthAndApp() {
  bindEvents();
  switchView("projectsView");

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
