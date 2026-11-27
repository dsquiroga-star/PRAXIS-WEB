const activeUsername = localStorage.getItem("praxis_active_user");

// Si alguien abre praxis.html directo sin haber iniciado sesión, lo regresa a index.html
if (!activeUsername) {
  window.location.href = "index.html";
}

const missionsData = [
  {
    id: 1,
    shortTitle: "1. PROBLEMÁTICA",
    missionName: "Definir Causas y Efectos",
    xp: 250,
    question: "¿Qué herramienta metodológica del PEA permite estructurar causas y efectos de un problema?",
    options: [
      "Árbol de Problemas",
      "Diagrama de Gantt",
      "Presupuesto General"
    ],
    correctIndex: 0
  },
  {
    id: 2,
    shortTitle: "2. JUSTIFICACIÓN",
    missionName: "Alinear con ODS 4",
    xp: 250,
    question: "¿Cuál es el enfoque principal de la justificación tecnológica en PRAXIS?",
    options: [
      "Reemplazar totalmente al docente en el aula",
      "Elevar la motivación y retención mediante gamificación aplicada al PEA",
      "Imprimir libros físicos más extensos"
    ],
    correctIndex: 1
  },
  {
    id: 3,
    shortTitle: "3. ESTADO DEL ARTE",
    missionName: "Citar Fuentes Científicas",
    xp: 250,
    question: "¿Qué identificador garantiza que un artículo científico en nuestra matriz sea real y verificable?",
    options: [
      "Un enlace de Wikipedia",
      "El código DOI y bases indexadas (Scielo, Redalyc, Scopus)",
      "Una captura de pantalla sin autor"
    ],
    correctIndex: 1
  },
  {
    id: 4,
    shortTitle: "4. METODOLOGÍA",
    missionName: "Gestionar Sprints Ágiles",
    xp: 250,
    question: "¿Qué marco de trabajo ágil utilizamos para dividir el desarrollo de PRAXIS en entregas cortas?",
    options: [
      "Cascada rígida tradicional",
      "Scrum con Sprints e Historias de Usuario",
      "Improvisación sin cronograma"
    ],
    correctIndex: 1
  },
  {
    id: 5,
    shortTitle: "5. ANTEPROYECTO FINAL",
    missionName: "Validar Producto Integrador",
    xp: 250,
    question: "¿Cuál es el objetivo final del módulo PRAXIS en Proyecto Integrador de Saberes I?",
    options: [
      "Optimizar la comprensión y desarrollo estructurado de anteproyectos",
      "Solo jugar sin entregar documentación",
      "Evitar el uso de bases de datos"
    ],
    correctIndex: 0
  }
];

function getUsersStore() {
  try {
    return JSON.parse(localStorage.getItem("praxis_users")) || {};
  } catch (err) {
    return {};
  }
}

function saveUsersStore(store) {
  localStorage.setItem("praxis_users", JSON.stringify(store));
}

let currentMission = null;

function getCurrentUserData() {
  const store = getUsersStore();
  if (!store[activeUsername]) {
    store[activeUsername] = { password: "", completed: [] };
    saveUsersStore(store);
  }
  return store[activeUsername];
}

function getLevelTitle(xp) {
  if (xp >= 1250) return "Nivel 5: Maestro Investigador";
  if (xp >= 750) return "Nivel 4: Arquitecto Web";
  if (xp >= 500) return "Nivel 3: Desarrollador Novel";
  if (xp >= 250) return "Nivel 2: Aprendiz Técnico";
  return "Nivel 1: Explorador PIS I";
}

function renderApp() {
  const userData = getCurrentUserData();
  const completedIds = userData.completed || [];

  document.getElementById("studentName").textContent = activeUsername;

  const totalMissions = missionsData.length;
  const completedCount = completedIds.length;
  const totalXp = completedCount * 250;
  const percent = Math.round((completedCount / totalMissions) * 100);

  document.getElementById("xpPoints").textContent = totalXp.toLocaleString();
  document.getElementById("userLevel").textContent = getLevelTitle(totalXp);
  document.getElementById("badgesCount").textContent = completedCount;

  document.getElementById("topProgressFill").style.width = `${percent}%`;
  document.getElementById("topProgressText").textContent = `${percent}%`;
  document.getElementById("bottomProgressFill").style.width = `${percent}%`;
  document.getElementById("bottomProgressText").textContent = `${percent}%`;

  const roadmap = document.getElementById("roadmapContainer");
  roadmap.innerHTML = "";

  missionsData.forEach((m, index) => {
    const isDone = completedIds.includes(m.id);
    const isNext = !isDone && (index === 0 || completedIds.includes(missionsData[index - 1].id));

    const node = document.createElement("div");
    node.className = `node-item ${isDone ? "completed" : ""} ${isNext ? "active" : ""}`;

    let icon = "🔒";
    if (isDone) icon = "✓";
    else if (isNext) icon = "⚡";
    else if (m.id === 5) icon = "🎁";

    node.innerHTML = `
      <span class="node-status-tag">${isDone ? "VICTORY" : ""}</span>
      <div class="node-circle">${icon}</div>
      <span class="node-title">${m.shortTitle}</span>
    `;

    node.addEventListener("click", () => openMissionModal(m));
    roadmap.appendChild(node);
  });

  const missionsList = document.getElementById("activeMissionsList");
  missionsList.innerHTML = "";

  missionsData.forEach((m) => {
    const isDone = completedIds.includes(m.id);
    const btn = document.createElement("button");
    btn.className = `mission-btn ${isDone ? "done" : ""}`;
    btn.innerHTML = `
      <div class="mission-btn-header">
        <span>${m.missionName}</span>
        <span>${isDone ? "✅" : `(${m.xp} XP)`}</span>
      </div>
      <div class="mini-bar"><div class="mini-bar-fill"></div></div>
    `;
    btn.addEventListener("click", () => openMissionModal(m));
    missionsList.appendChild(btn);
  });
}

function openMissionModal(mission) {
  currentMission = mission;
  document.getElementById("modalTitle").textContent = `${mission.shortTitle}: ${mission.missionName}`;
  document.getElementById("modalXp").textContent = `+${mission.xp} XP`;
  document.getElementById("modalQuestion").textContent = mission.question;
  document.getElementById("modalFeedback").textContent = "";

  const optionsDiv = document.getElementById("modalOptions");
  optionsDiv.innerHTML = "";

  mission.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = optText;
    btn.addEventListener("click", () => checkAnswer(idx));
    optionsDiv.appendChild(btn);
  });

  document.getElementById("missionModal").classList.add("show");
}

function checkAnswer(selectedIndex) {
  const feedback = document.getElementById("modalFeedback");
  if (selectedIndex === currentMission.correctIndex) {
    feedback.style.color = "#00b894";
    feedback.textContent = `¡Correcto! Has desbloqueado +${currentMission.xp} XP y tu medalla de avance.`;

    const store = getUsersStore();
    if (!store[activeUsername]) {
      store[activeUsername] = { password: "", completed: [] };
    }
    if (!store[activeUsername].completed.includes(currentMission.id)) {
      store[activeUsername].completed.push(currentMission.id);
      saveUsersStore(store);
    }

    setTimeout(() => {
      document.getElementById("missionModal").classList.remove("show");
      renderApp();
    }, 1000);
  } else {
    feedback.style.color = "#ff7675";
    feedback.textContent = "Respuesta incorrecta. Revisa los fundamentos del PEA e inténtalo de nuevo.";
  }
}

document.getElementById("closeModalBtn").addEventListener("click", () => {
  document.getElementById("missionModal").classList.remove("show");
});

document.getElementById("resetBtn").addEventListener("click", () => {
  const store = getUsersStore();
  if (store[activeUsername]) {
    store[activeUsername].completed = [];
    saveUsersStore(store);
  }
  renderApp();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("praxis_active_user");
  window.location.href = "index.html";
});

if (activeUsername) {
  renderApp();
}