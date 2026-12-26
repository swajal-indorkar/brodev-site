const REELS = [
  {
    id: "os-p1",
    badge: "OS · UNIT 1 · PART 01",
    title: "OS Bridge, Objectives, Functions & Evolution",
    duration: "0:49",
    src: "videos/os_part1.mp4",
    poster: "assets/poster_p1.jpg",
    note: "Exam cue: Draw the 4-layer stack (User → Apps → Kernel → HW) + list 4 core functions.",
  },
  {
    id: "os-p2",
    badge: "OS · UNIT 1 · PART 02",
    title: "Program vs Process, Files, Shell & System Calls",
    duration: "0:46",
    src: "videos/os_part2.mp4",
    poster: "assets/poster_p2.jpg",
    note: "Exam cue: Passive Disk file vs Active RAM Process (PID) + fork/read/write/exit trap.",
  },
  {
    id: "os-p3",
    badge: "OS · UNIT 1 · PART 03",
    title: "Kernel Architectures & Dual-Mode Operation",
    duration: "0:53",
    src: "videos/os_part3.mp4",
    poster: "assets/poster_p3.jpg",
    note: "Exam cue: Monolithic vs Micro vs Layered (L0→L3) + CPU Mode Bit 1 (User) ⇄ 0 (Kernel).",
  },
];

const SUBJECTS = [
  {
    code: "BCSE4T12 · PCC-IV",
    key: "OS",
    name: "Operating System",
    status: "3 REELS LIVE",
    soon: false,
    desc: "Unit 1 complete: Objectives, Functions, Evolution, Processes, Syscalls, Kernels & Dual Mode.",
  },
  {
    code: "BCSE4T13 · PCC-V",
    key: "AI",
    name: "Artificial Intelligence",
    status: "PYQs READY",
    soon: false,
    desc: "Intelligent agents, BFS/DFS/A* search, heuristics, knowledge representation & logic.",
  },
  {
    code: "BMD4T14 · MDM-II",
    key: "QC",
    name: "Quantum Computing",
    status: "PYQs READY",
    soon: false,
    desc: "Qubits, superposition, Bloch sphere, quantum gates (X, H, CNOT) & entanglement.",
  },
  {
    code: "BOE4T01–03 · OE-II",
    key: "ALL",
    name: "Labs & Open Electives",
    status: "COMING SOON",
    soon: true,
    desc: "Hardware & Networking Lab, OS/AI Practicals, Technical Report Writing & UHV notes.",
  },
];

const PYQS = [
  {
    id: "os-q1",
    subj: "OS",
    unit: "Unit 1",
    year: "RTMNU SEE Pattern",
    marks: "7M",
    q: "Explain the objectives and four core functions of an Operating System with a neat layered diagram.",
    points: [
      "3 Core Objectives: Convenience (easy user interface), Efficiency (maximize CPU/RAM/I/O utilization), and Ability to Evolve (support new hardware/features).",
      "4 Core Functions: Process Management (scheduling, threads), Memory Management (allocation, paging), File Management (folders, permissions), I/O & Security (drivers, protection).",
      "Briefly summarize OS evolution: 1950s Batch → Multiprogramming → Time-Sharing → Modern Multithreaded/Cloud OS.",
    ],
    diagram: "Draw 4-layer stack: USER ↔ APPS ↔ OS KERNEL (Resource Manager) ↔ HARDWARE (CPU, RAM, Disk, I/O).",
  },
  {
    id: "os-q2",
    subj: "OS",
    unit: "Unit 1",
    year: "RTMNU SEE Pattern",
    marks: "6M",
    q: "Differentiate between Program and Process. Explain the role of Shell and System Calls.",
    points: [
      "Program: Passive, static executable file stored on disk (no CPU, no stack/heap). Process: Active program loaded into RAM with PID, Stack, Heap, Data/Text & PCB.",
      "Shell: Command interpreter (Bash / PowerShell) that parses user commands and forwards requests to the kernel.",
      "System Calls: Only safe programmatic interface for user apps to request privileged kernel services via a software Trap (e.g., fork(), read(), write(), exit()).",
    ],
    diagram: "Show User Space (App) → [SYSCALL / TRAP: fork, read, write, exit] → Kernel Space (Privileged Hardware Access).",
  },
  {
    id: "os-q3",
    subj: "OS",
    unit: "Unit 1",
    year: "RTMNU SEE Pattern",
    marks: "7M",
    q: "Compare Monolithic, Micro-Kernel, and Layered Kernel architectures with pros and cons.",
    points: [
      "Monolithic (e.g., Linux): All OS services run inside kernel space. Pro: Very fast. Con: Single driver bug can crash entire OS.",
      "Micro-Kernel: Minimal core (IPC, basic scheduling, core memory); drivers/file servers live in user space. Pro: Safer & modular. Con: Higher IPC overhead.",
      "Layered (L0 → LN): Strict bottom-up stack where layer i calls only layer i-1. Pro: Easy to debug & maintain. Con: Hard to strictly order layers.",
    ],
    diagram: "Side-by-side 3 boxes: Big Kernel slab (Monolithic) | User servers ↕ IPC ↕ Tiny core (Micro) | L3→L2→L1→L0 (Layered).",
  },
  {
    id: "os-q4",
    subj: "OS",
    unit: "Unit 1",
    year: "RTMNU SEE Pattern",
    marks: "4M",
    q: "What is Dual-Mode Operation? Why is the hardware Mode Bit essential for OS protection?",
    points: [
      "CPU uses a hardware Mode Bit to separate User Mode (bit = 1) from Kernel/Supervisor Mode (bit = 0).",
      "User apps run with restricted privileges so they cannot directly modify hardware, page tables, or other processes.",
      "On a System Call / Interrupt / Trap, hardware flips bit 1 → 0 to execute privileged instructions safely, then restores 0 → 1 on return.",
    ],
    diagram: "Draw User Mode (Bit=1) → [⚡ Trap / Syscall] → Kernel Mode (Bit=0) → [Return] → User Mode.",
  },
  {
    id: "os-q5",
    subj: "OS",
    unit: "Unit 1",
    year: "RTMNU SEE Pattern",
    marks: "6M",
    q: "Trace the Evolution of Operating Systems from Batch Systems to Modern OS.",
    points: [
      "Batch OS (1950s): Jobs grouped on punch cards; executed sequentially with high CPU idle time during I/O.",
      "Multiprogramming (1960s): Multiple jobs kept in RAM; CPU switches whenever one waits for I/O to keep CPU busy.",
      "Time-Sharing (1970s): Rapid CPU time-slices for interactive multi-user computing.",
      "Modern OS: Multithreaded, virtualized, cloud-ready, and mobile-optimized.",
    ],
    diagram: "Vertical timeline: 1950s Batch → 1960s Multiprogramming → 1970s Time-Sharing → Today Modern OS.",
  },
  {
    id: "os-q6",
    subj: "OS",
    unit: "Unit 1",
    year: "RTMNU SEE Pattern",
    marks: "4M",
    q: "Explain the File Abstraction and its four basic operations in an Operating System.",
    points: [
      "OS hides raw disk sectors/tracks behind a clean named File abstraction (documents, code, images, device files).",
      "Core operations: open() to locate & prepare handle, read() to fetch bytes, write() to save updates, close() to release handle/flush buffers.",
      "Enables permissions, directories, and uniform I/O access across storage devices.",
    ],
    diagram: "File row cards (os_notes.pdf, sched.c) feeding into 4 pills: open() → read() → write() → close().",
  },
  {
    id: "ai-q1",
    subj: "AI",
    unit: "Unit 1",
    year: "RTMNU SEE Pattern",
    marks: "7M",
    q: "Define an Intelligent Agent and explain PEAS (Performance, Environment, Actuators, Sensors) with an example.",
    points: [
      "An agent perceives its environment through sensors and acts upon it through actuators to maximize a performance measure.",
      "PEAS breaks down any AI task cleanly — e.g., Automated Taxi: P (safe, fast, legal), E (roads, traffic, pedestrians), A (steering, brake, horn), S (cameras, LiDAR, GPS).",
      "Mention agent types: Simple Reflex, Model-Based, Goal-Based, and Utility-Based agents.",
    ],
    diagram: "Agent loop: Environment → Sensors → Agent Program → Actuators → Environment.",
  },
  {
    id: "ai-q2",
    subj: "AI",
    unit: "Unit 2",
    year: "RTMNU SEE Pattern",
    marks: "7M",
    q: "Compare Uninformed Search (BFS, DFS) vs Informed Search (A*) with completeness and optimality.",
    points: [
      "BFS explores level-by-level (Queue): Complete & Optimal (unit cost), high space O(b^d).",
      "DFS explores deep first (Stack): Low space O(bm), not guaranteed optimal or complete in infinite spaces.",
      "A* uses f(n) = g(n) + h(n). With an admissible (never overestimating) heuristic h(n), A* is both Complete and Optimal.",
    ],
    diagram: "Small comparison table: Algorithm | Data Structure | Complete | Optimal | Space.",
  },
  {
    id: "ai-q3",
    subj: "AI",
    unit: "Unit 1",
    year: "RTMNU SEE Pattern",
    marks: "4M",
    q: "What is the Turing Test? Briefly state its significance in Artificial Intelligence.",
    points: [
      "Proposed by Alan Turing (1950): A human interrogator chats via text with a human and a machine.",
      "If the interrogator cannot reliably tell which is the machine, it passes the test of human-level conversational behavior.",
      "Required capabilities: NLP, Knowledge Representation, Automated Reasoning, and Machine Learning.",
    ],
    diagram: "Interrogator (C) connected via text terminals to Human (B) and AI Machine (A).",
  },
  {
    id: "qc-q1",
    subj: "QC",
    unit: "Unit 1",
    year: "RTMNU SEE Pattern",
    marks: "6M",
    q: "Differentiate between a Classical Bit and a Qubit. Explain Superposition and Measurement.",
    points: [
      "Classical bit is strictly 0 or 1. A Qubit is a two-level quantum state |ψ⟩ = α|0⟩ + β|1⟩ where |α|² + |β|² = 1.",
      "Superposition lets a qubit exist in a linear combination of |0⟩ and |1⟩ until measured.",
      "Measurement collapses |ψ⟩ to |0⟩ with probability |α|² or |1⟩ with probability |β|² (Born rule).",
    ],
    diagram: "Draw a Bloch sphere showing |0⟩ (north pole), |1⟩ (south pole), and state vector |ψ⟩.",
  },
  {
    id: "qc-q2",
    subj: "QC",
    unit: "Unit 2",
    year: "RTMNU SEE Pattern",
    marks: "7M",
    q: "Explain the Hadamard (H), Pauli-X, and CNOT quantum gates with matrix representations.",
    points: [
      "Pauli-X acts like a classical NOT gate: flips |0⟩ ↔ |1⟩.",
      "Hadamard (H) creates equal superposition: H|0⟩ = (|0⟩ + |1⟩)/√2 = |+⟩.",
      "CNOT (2-qubit gate) flips the target qubit iff the control qubit is |1⟩ — key to creating entanglement.",
    ],
    diagram: "Show circuit: q0 —[H]—●—  and  q1 —⊕— to produce Bell State |Φ+⟩.",
  },
  {
    id: "qc-q3",
    subj: "QC",
    unit: "Unit 2",
    year: "RTMNU SEE Pattern",
    marks: "4M",
    q: "What is Quantum Entanglement? Give the expression for a Bell State.",
    points: [
      "A joint state of two or more qubits that cannot be factored into individual single-qubit states.",
      "Measuring one entangled qubit immediately correlates with the outcome of the other.",
      "Bell State example: |Φ+⟩ = (|00⟩ + |11⟩) / √2.",
    ],
    diagram: "Circuit H on q0 followed by CNOT(q0 → q1) producing |Φ+⟩.",
  },
];

let activeReelId = REELS[0].id;
let activeSubjFilter = "ALL";
let searchTerm = "";
let revisedSet = new Set(JSON.parse(localStorage.getItem("brodev_revised") || "[]"));

function saveRevised() {
  localStorage.setItem("brodev_revised", JSON.stringify([...revisedSet]));
  document.getElementById("stat-done").textContent = `${revisedSet.size}/${PYQS.length}`;
}

function setActiveNav(key) {
  document.querySelectorAll(".bottom-nav .bn-item").forEach((b) => {
    b.classList.toggle("active", b.dataset.nav === key);
  });
  document.querySelectorAll(".top-nav a[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === key);
  });
}

function renderSubjects() {
  const grid = document.getElementById("subject-grid");
  grid.innerHTML = SUBJECTS.map(
    (s) => `
      <button class="subj-card" data-jump="${s.key}">
        <div class="subj-top">
          <span class="subj-code">${s.code}</span>
          <span class="subj-status ${s.soon ? "soon" : ""}">${s.status}</span>
        </div>
        <div class="subj-name">${s.name}</div>
        <div class="subj-desc">${s.desc}</div>
      </button>
    `
  ).join("");

  grid.querySelectorAll(".subj-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.jump;
      activeSubjFilter = k;
      document.querySelectorAll("#pyq-filters .filter-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.subj === k);
      });
      renderPyqs();
      setActiveNav("pyqs");
      document.getElementById("pyqs").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function selectReel(id, autoplay = false) {
  const r = REELS.find((x) => x.id === id);
  if (!r) return;
  activeReelId = id;
  const video = document.getElementById("reel-player");
  const source = document.getElementById("reel-source");
  video.poster = r.poster;
  source.src = r.src;
  video.load();
  if (autoplay) video.play().catch(() => {});

  document.getElementById("np-badge").textContent = r.badge;
  document.getElementById("np-dur").textContent = r.duration;
  document.getElementById("np-title").textContent = r.title;
  document.getElementById("np-note").textContent = r.note;

  renderQueue();
}

function renderQueue() {
  const qEl = document.getElementById("reel-queue");
  qEl.innerHTML = REELS.map(
    (r, idx) => `
      <button class="queue-item ${r.id === activeReelId ? "active" : ""}" data-reel="${r.id}">
        <img src="${r.poster}" alt="${r.title}" class="q-thumb" />
        <div class="q-info">
          <div class="q-part">PART 0${idx + 1} · 60 FPS</div>
          <div class="q-title">${r.title}</div>
        </div>
        <span class="q-dur">${r.duration}</span>
      </button>
    `
  ).join("");

  qEl.querySelectorAll(".queue-item").forEach((btn) => {
    btn.addEventListener("click", () => selectReel(btn.dataset.reel, true));
  });
}

function renderReelsOverlay() {
  const feed = document.getElementById("ro-feed");
  feed.innerHTML = REELS.map(
    (r) => `
      <div class="ro-slide" data-slide="${r.id}">
        <div class="ro-card">
          <video controls playsinline preload="metadata" loop poster="${r.poster}" src="${r.src}"></video>
          <div class="ro-meta">
            <span class="ro-pill">${r.badge} · ${r.duration}</span>
            <div class="ro-title">${r.title}</div>
            <div class="ro-note">${r.note}</div>
          </div>
        </div>
      </div>
    `
  ).join("");
}

function openReelsOverlay(scrollToId = activeReelId) {
  const overlay = document.getElementById("reels-overlay");
  document.getElementById("reel-player").pause();
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("reels-open");
  setActiveNav("reels");

  const target = overlay.querySelector(`[data-slide="${scrollToId}"]`);
  if (target) target.scrollIntoView({ behavior: "auto" });
}

function closeReelsOverlay(nextNav = "home") {
  const overlay = document.getElementById("reels-overlay");
  overlay.querySelectorAll("video").forEach((v) => v.pause());
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("reels-open");
  setActiveNav(nextNav);
}

function renderPyqs() {
  const list = document.getElementById("pyq-list");
  const q = searchTerm.trim().toLowerCase();
  const filtered = PYQS.filter((item) => {
    const matchSubj = activeSubjFilter === "ALL" || item.subj === activeSubjFilter;
    const matchText =
      !q ||
      item.q.toLowerCase().includes(q) ||
      item.subj.toLowerCase().includes(q) ||
      item.points.some((p) => p.toLowerCase().includes(q));
    return matchSubj && matchText;
  });

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">No PYQs matched "${searchTerm}". Try searching "Kernel", "Dual", or "Qubit".</div>`;
    return;
  }

  list.innerHTML = filtered
    .map((item) => {
      const done = revisedSet.has(item.id);
      const pillClass = item.subj === "OS" ? "pill-os" : item.subj === "AI" ? "pill-ai" : "pill-qc";
      return `
        <article class="pyq-card ${done ? "revised" : ""}" id="card-${item.id}">
          <div class="pyq-head" data-toggle="${item.id}">
            <div>
              <div class="pyq-meta">
                <span class="pill ${pillClass}">${item.subj} · ${item.unit}</span>
                <span class="pill pill-marks">${item.marks}</span>
                <span class="pill">${item.year}</span>
              </div>
              <h3 class="pyq-q">${item.q}</h3>
            </div>
            <div class="pyq-actions">
              <button class="check-btn ${done ? "done" : ""}" data-check="${item.id}">${done ? "✓ REVISED" : "MARK DONE"}</button>
              <span class="expand-icon">+</span>
            </div>
          </div>
          <div class="pyq-body">
            <div class="ans-label">Exam Answer Blueprint</div>
            <ul class="ans-points">
              ${item.points.map((p) => `<li>${p}</li>`).join("")}
            </ul>
            <div class="diagram-cue">Diagram Cue: ${item.diagram}</div>
          </div>
        </article>
      `;
    })
    .join("");

  list.querySelectorAll("[data-toggle]").forEach((head) => {
    head.addEventListener("click", (e) => {
      if (e.target.closest("[data-check]")) return;
      const card = document.getElementById(`card-${head.dataset.toggle}`);
      const isOpen = card.classList.toggle("open");
      card.querySelector(".expand-icon").textContent = isOpen ? "−" : "+";
    });
  });

  list.querySelectorAll("[data-check]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.dataset.check;
      if (revisedSet.has(id)) revisedSet.delete(id);
      else revisedSet.add(id);
      saveRevised();
      renderPyqs();
    });
  });
}

// Init
document.getElementById("stat-reels").textContent = REELS.length;
document.getElementById("stat-pyqs").textContent = PYQS.length;
saveRevised();
renderSubjects();
renderQueue();
renderReelsOverlay();
renderPyqs();

document.querySelectorAll("[data-open-reels]").forEach((btn) => {
  btn.addEventListener("click", () => openReelsOverlay(activeReelId));
});
document.getElementById("ro-close").addEventListener("click", () => closeReelsOverlay("home"));

document.querySelectorAll("[data-nav]").forEach((el) => {
  el.addEventListener("click", (e) => {
    const key = el.dataset.nav;
    if (key === "reels") {
      e.preventDefault();
      openReelsOverlay(activeReelId);
      return;
    }
    e.preventDefault();
    closeReelsOverlay(key);
    if (key === "home") window.scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById(key)?.scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll("#pyq-filters .filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeSubjFilter = btn.dataset.subj;
    document.querySelectorAll("#pyq-filters .filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderPyqs();
  });
});

document.getElementById("search-input").addEventListener("input", (e) => {
  searchTerm = e.target.value;
  renderPyqs();
});
