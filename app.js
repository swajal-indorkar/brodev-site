const REELS = [
  {
    id: "os-p1",
    badge: "OS · UNIT 1 · PART 01",
    shortLabel: "PART 01",
    title: "OS Bridge, Objectives, Functions & Evolution",
    duration: "0:49",
    src: "videos/os_part1.mp4",
    poster: "assets/poster_p1.jpg",
    note: "Exam cue: Draw the 4-layer stack (User → Apps → Kernel → HW) + list 4 core functions.",
    relatedNotes: ["os-q1", "os-q5"],
  },
  {
    id: "os-p2",
    badge: "OS · UNIT 1 · PART 02",
    shortLabel: "PART 02",
    title: "Program vs Process, Files, Shell & System Calls",
    duration: "0:46",
    src: "videos/os_part2.mp4",
    poster: "assets/poster_p2.jpg",
    note: "Exam cue: Passive Disk file vs Active RAM Process (PID) + fork/read/write/exit trap.",
    relatedNotes: ["os-q2", "os-q6"],
  },
  {
    id: "os-p3",
    badge: "OS · UNIT 1 · PART 03",
    shortLabel: "PART 03",
    title: "Kernel Architectures & Dual-Mode Operation",
    duration: "0:53",
    src: "videos/os_part3.mp4",
    poster: "assets/poster_p3.jpg",
    note: "Exam cue: Monolithic vs Micro vs Layered (L0→L3) + CPU Mode Bit 1 (User) ⇄ 0 (Kernel).",
    relatedNotes: ["os-q3", "os-q4"],
  },
  {
    id: "os-u2-p1",
    badge: "OS · UNIT 2 · PART 01",
    shortLabel: "U2 · P01",
    title: "CPU Scheduling: FCFS, SJF & Round Robin",
    duration: "0:47",
    src: "videos/os_unit2_p1.mp4",
    poster: "assets/poster_u2_p1.jpg",
    note: "Exam cue: Gantt charts for P1(12), P2(4), P3(2) — FCFS 9.3ms vs SJF 2.7ms vs RR (q=2) 5.3ms.",
    relatedNotes: ["os-q7"],
  },
  {
    id: "ai-p1",
    badge: "AI · UNIT 1 · 3D EDITION",
    shortLabel: "AI · P01",
    fpsLabel: "3D · 30 FPS",
    title: "AI Views, Turing Test, State Space & Production Sys (3D · Bunty Voice)",
    duration: "1:12",
    src: "videos/ai_part1.mp4?v=bunty2",
    poster: "assets/poster_ai1.jpg?v=modern1",
    note: "Exam cue: Russell & Norvig 2×2 grid, 1950 Turing Test, 3D S₀→Rules→Goal tree & KB/WM/Control loop.",
    relatedNotes: ["ai-q3", "ai-q1"],
  },
  {
    id: "ai-p2",
    badge: "AI · UNIT 2 · 3D EDITION",
    shortLabel: "AI · P02",
    fpsLabel: "3D · 24 FPS",
    title: "BFS vs DFS vs A* Search (3D · Bunty Voice)",
    duration: "1:10",
    src: "videos/ai_part2.mp4",
    poster: "assets/poster_ai2.jpg",
    note: "Exam cue (7M PYQ): BFS Queue O(bᵈ) vs DFS Stack O(bm) vs A* f(n)=g(n)+h(n) admissible heuristic.",
    relatedNotes: ["ai-q2"],
  },
  {
    id: "ai-p3",
    badge: "AI · UNIT 2 · 3D EDITION",
    shortLabel: "AI · P03",
    fpsLabel: "3D · 30 FPS",
    title: "Gen & Test, Hill Climbing, Best-First, AO* & CSP (3D · Bunty Voice)",
    duration: "1:09",
    src: "videos/ai_part3.mp4",
    poster: "assets/poster_ai3.jpg",
    note: "Exam cue: Hill Climbing traps (Local Max, Plateau, Ridge), Priority Queue h(n), AO* AND-OR tree & CSP (X, D, C).",
    relatedNotes: ["ai-q2"],
  },
  {
    id: "qc-p1",
    badge: "QC · UNIT 1 · 3D EDITION",
    shortLabel: "QC · P01",
    fpsLabel: "3D · 30 FPS",
    title: "Classical Bit vs Qubit, Superposition & Bloch Sphere (3D · Bunty Voice)",
    duration: "0:57",
    src: "videos/qc_part1.mp4",
    poster: "assets/poster_qc1.jpg",
    note: "Exam cue (6M): Superposition |ψ⟩=α|0⟩+β|1⟩ (|α|²+|β|²=1), Bloch Sphere poles |0⟩/|1⟩ & measurement collapse.",
    relatedNotes: ["qc-q1"],
  },
  {
    id: "qc-p2",
    badge: "QC · UNIT 2 · EVOLVED FUSION",
    shortLabel: "QC · P02",
    fpsLabel: "60 FPS · CRF 18",
    title: "Quantum Gates: Pauli-X, Hadamard (H), CNOT & Bell State |Φ⁺⟩ (Bunty v4)",
    duration: "1:11",
    src: "videos/qc_part2.mp4",
    poster: "assets/poster_qc2.jpg",
    note: "Exam cue (7M): Pauli-X flip [[0,1],[1,0]], Hadamard H²=I superposition, CNOT 4×4 matrix & H+CNOT → Bell State |Φ⁺⟩=(|00⟩+|11⟩)/√2.",
    relatedNotes: ["qc-q2"],
  },
];

const SUBJECTS = [
  {
    code: "BCSE4T12 · PCC-IV",
    key: "OS",
    name: "Operating System",
    status: "4 REELS + 7 NOTES",
    soon: false,
    desc: "Unit 1 complete + Unit 2 CPU Scheduling (FCFS, SJF & Round Robin Gantt charts).",
  },
  {
    code: "BCSE4T13 · PCC-V",
    key: "AI",
    name: "Artificial Intelligence",
    status: "3 REELS + 3 NOTES",
    soon: false,
    desc: "Unit 1 & Unit 2 complete (3D Bunty reels): AI Views, Turing Test, BFS/DFS/A*, Hill Climbing, AO* & CSP + PEAS PYQs.",
  },
  {
    code: "BMD4T14 · MDM-II",
    key: "QC",
    name: "Quantum Computing",
    status: "1 REEL + 3 NOTES",
    soon: false,
    desc: "Unit 1 3D reel ready (Qubit, Superposition & Bloch Sphere) + quantum gates (X, H, CNOT) & entanglement PYQs.",
  },
  {
    code: "BOE4T01–03 · OE-II",
    key: "ALL",
    name: "OE-II, AEC/VEC & Labs",
    status: "COMING SOON",
    soon: true,
    desc: "Biomedical Engg (OE-II), TRW, Economics & Entrepreneurship, UHV, OS/AI Labs & Hardware & Networking Lab.",
  },
];

const PYQS = [
  {
    id: "os-q1",
    subj: "OS",
    unit: "Unit 1",
    year: "RTMNU SEE Pattern",
    marks: "7M",
    reelId: "os-p1",
    noteTitle: "OS Objectives, Functions & 4-Layer Bridge",
    noteImg: "assets/notes/os-q1.webp",
    noteCaption: "Covers the 4-layer bridge diagram, 3 core objectives, 4 functions (2×2 rubric) & OS evolution cue.",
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
    reelId: "os-p2",
    noteTitle: "Program vs Process, Shell & System Calls",
    noteImg: "assets/notes/os-q2.webp",
    noteCaption: "Passive Disk Program vs Active RAM Process (PID, PCB, Stack/Heap), Shell & Syscall Trap doorway.",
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
    reelId: "os-p3",
    noteTitle: "Kernel Architectures Compared",
    noteImg: "assets/notes/os-q3.webp",
    noteCaption: "Side-by-side Monolithic, Micro-Kernel & Layered (L0→L3) diagrams plus full exam comparison table.",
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
    reelId: "os-p3",
    noteTitle: "Dual-Mode Operation & Mode Bit",
    noteImg: "assets/notes/os-q4.webp",
    noteCaption: "Hardware Mode Bit cycle (1 = User ⇄ 0 = Kernel), privileged instructions & illegal-op trap handling.",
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
    reelId: "os-p1",
    noteTitle: "Evolution of Operating Systems",
    noteImg: "assets/notes/os-q5.webp",
    noteCaption: "1950s Batch → 1960s Multiprogramming → 1970s Time-Sharing → Modern OS timeline with CPU utilization bars.",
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
    reelId: "os-p2",
    noteTitle: "File Abstraction & 4 Core Operations",
    noteImg: "assets/notes/os-q6.webp",
    noteCaption: "Raw Disk → Named Files pipeline plus open(), read(), write(), close() and permission/I/O benefits.",
    q: "Explain the File Abstraction and its four basic operations in an Operating System.",
    points: [
      "OS hides raw disk sectors/tracks behind a clean named File abstraction (documents, code, images, device files).",
      "Core operations: open() to locate & prepare handle, read() to fetch bytes, write() to save updates, close() to release handle/flush buffers.",
      "Enables permissions, directories, and uniform I/O access across storage devices.",
    ],
    diagram: "File row cards (os_notes.pdf, sched.c) feeding into 4 pills: open() → read() → write() → close().",
  },
  {
    id: "os-q7",
    subj: "OS",
    unit: "Unit 2",
    year: "RTMNU SEE Pattern",
    marks: "7M",
    reelId: "os-u2-p1",
    noteTitle: "CPU Scheduling: FCFS, SJF & Round Robin",
    noteImg: "assets/notes/os-q7.webp",
    noteCaption: "Color-coded Gantt charts, exact Waiting Time math (9.3 vs 2.7 vs 5.3 ms), formulas & trade-offs.",
    q: "Compare FCFS, SJF, and Round Robin (q = 2 ms) CPU Scheduling algorithms with Gantt charts and Average Waiting Time.",
    points: [
      "Given AT = 0 for P1 (12 ms), P2 (4 ms), P3 (2 ms): FCFS executes P1 → P2 → P3 with WT (0, 12, 16), Avg WT = 9.3 ms (suffers from Convoy Effect).",
      "SJF (non-preemptive) runs shortest burst first P3 → P2 → P1 with WT (0, 2, 6), Avg WT = 2.7 ms (−71% lower wait, but risks starvation of long jobs).",
      "Round Robin (q = 2 ms) gives every process fair time slices with 2.0 ms response time, WT (6, 6, 4), Avg WT = 5.3 ms (zero starvation, small context-switch overhead).",
    ],
    diagram: "Draw all 3 Gantt charts (0–18 ms) + state TAT = CT − AT and WT = TAT − BT.",
  },
  {
    id: "ai-q1",
    subj: "AI",
    unit: "Unit 4",
    year: "RTMNU SEE Pattern",
    marks: "7M",
    reelId: null,
    noteTitle: "Intelligent Agent & PEAS Framework",
    noteImg: "assets/notes/ai-q1.webp",
    noteCaption: "Sensors–Program–Actuators loop, full Automated Taxi PEAS breakdown & 4 agent types.",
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
    reelId: "ai-p2",
    noteTitle: "BFS vs DFS vs A* Search",
    noteImg: "assets/notes/ai-q2.webp",
    noteCaption: "Visual traversal trees, f(n) = g(n) + h(n) admissible heuristic rule & complete exam comparison table.",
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
    reelId: "ai-p1",
    noteTitle: "The Turing Test (1950)",
    noteImg: "assets/notes/ai-q3.webp",
    noteCaption: "Blind text-terminal diagram (C vs B & A), pass rule & 4 AI capabilities (NLP, KR, Reasoning, ML).",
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
    reelId: null,
    noteTitle: "Classical Bit vs Qubit & Bloch Sphere",
    noteImg: "assets/notes/qc-q1.webp",
    noteCaption: "3D Bloch sphere vector diagram, |ψ⟩ = α|0⟩ + β|1⟩ normalization, comparison & Born rule collapse.",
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
    reelId: "qc-p2",
    noteTitle: "Quantum Gates: Pauli-X, H & CNOT",
    noteImg: "assets/notes/qc-q2.webp",
    noteCaption: "Exact 2×2 & 4×4 unitary matrices, state actions & Bell-state circuit creating |Φ⁺⟩.",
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
    reelId: null,
    noteTitle: "Quantum Entanglement & Bell State",
    noteImg: "assets/notes/qc-q3.webp",
    noteCaption: "Non-separable EPR pair |Φ⁺⟩ = (|00⟩+|11⟩)/√2, Alice/Bob correlation diagram & all 4 Bell states.",
    q: "What is Quantum Entanglement? Give the expression for a Bell State.",
    points: [
      "A joint state of two or more qubits that cannot be factored into individual single-qubit states.",
      "Measuring one entangled qubit immediately correlates with the outcome of the other.",
      "Bell State example: |Φ+⟩ = (|00⟩ + |11⟩) / √2.",
    ],
    diagram: "Circuit H on q0 followed by CNOT(q0 → q1) producing |Φ+⟩.",
  },
];

// SVG icon templates
const ICONS = {
  play: `<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`,
  playSm: `<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
  pauseSm: `<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
  volOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="18" height="18" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.2a9 9 0 0 1 0 13.6"/></svg>`,
  volOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="18" height="18" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg>`,
  notes: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" width="18" height="18" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-6 6-2.5-2.5L3 19"/></svg>`,
  bookmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" width="18" height="18" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>`,
  bookmarkFill: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>`,
  share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" width="18" height="18" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/></svg>`,
};

const SPEEDS = [1, 1.25, 1.5, 2];

// Persisted state helpers
function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

let activeReelId = REELS[0].id;
let activeSubjFilter = "ALL";
let notesSubjFilter = "ALL";
let searchTerm = "";
let revisedSet = new Set(loadJson("brodev_revised", []));
let savedReels = new Set(loadJson("brodev_saved_reels", []));
let autoNext = loadJson("brodev_autonext", true);
let isMuted = loadJson("brodev_muted", false);
let speedIdx = Math.max(0, SPEEDS.indexOf(loadJson("brodev_speed", 1)));

let overlayOpen = false;
let slideObserver = null;
let toastTimer = null;
let lbItems = [];
let lbIndex = 0;
let lbOpen = false;

// Utilities
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2200);
}

function saveRevised() {
  localStorage.setItem("brodev_revised", JSON.stringify([...revisedSet]));
  const total = PYQS.length;
  const done = revisedSet.size;
  const pct = total ? Math.round((done / total) * 100) : 0;
  document.getElementById("stat-done").textContent = `${done}/${total}`;
  document.getElementById("stat-pct").textContent = `${pct}%`;
  document.getElementById("stat-bar-fill").style.width = `${pct}%`;
}

function saveBookmarks() {
  localStorage.setItem("brodev_saved_reels", JSON.stringify([...savedReels]));
  renderQueue();
  syncOverlayControls();
}

function setActiveNav(key) {
  document.querySelectorAll(".bottom-nav .bn-item").forEach((b) => {
    b.classList.toggle("active", b.dataset.nav === key);
  });
  document.querySelectorAll(".top-nav a[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === key);
  });
}

function currentSpeed() {
  return SPEEDS[speedIdx] || 1;
}

function subjPillClass(subj) {
  if (subj === "OS") return "pill-os";
  if (subj === "AI") return "pill-ai";
  return "pill-qc";
}

function matchesSearch(item, q) {
  if (!q) return true;
  return (
    item.q.toLowerCase().includes(q) ||
    item.noteTitle.toLowerCase().includes(q) ||
    item.noteCaption.toLowerCase().includes(q) ||
    item.subj.toLowerCase().includes(q) ||
    item.unit.toLowerCase().includes(q) ||
    item.points.some((p) => p.toLowerCase().includes(q))
  );
}

// ---------------- Subjects ----------------
function renderSubjects() {
  const grid = document.getElementById("subject-grid");
  grid.innerHTML = SUBJECTS.map((s) => {
    const count = s.key === "ALL" ? PYQS.length : PYQS.filter((p) => p.subj === s.key).length;
    const foot = s.soon ? "Upcoming syllabus" : `${count} Short Note Pics · ${count} PYQs →`;
    return `
      <button type="button" class="subj-card" data-jump="${s.key}">
        <div class="subj-top">
          <span class="subj-code">${s.code}</span>
          <span class="subj-status ${s.soon ? "soon" : ""}">${s.status}</span>
        </div>
        <div class="subj-name">${s.name}</div>
        <div class="subj-desc">${s.desc}</div>
        <div class="subj-foot">${foot}</div>
      </button>
    `;
  }).join("");

  grid.querySelectorAll(".subj-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.jump;
      setNotesFilter(k);
      setPyqFilter(k);
      setActiveNav("notes");
      document.getElementById("notes").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function setNotesFilter(k) {
  notesSubjFilter = k;
  document.querySelectorAll("#notes-filters .filter-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.subj === k);
  });
  renderNotesGallery();
}

function setPyqFilter(k) {
  activeSubjFilter = k;
  document.querySelectorAll("#pyq-filters .filter-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.subj === k);
  });
  renderPyqs();
}

// ---------------- Mobile Reels Preview Rail ----------------
function renderMobileReelsRail() {
  const rail = document.getElementById("mobile-reels-rail");
  if (!rail) return;
  rail.innerHTML = REELS.map(
    (r) => `
      <button type="button" class="mr-card" data-open-reel-id="${r.id}">
        <img src="${r.poster}" alt="${escapeHtml(r.title)}" loading="lazy" />
        <span class="mr-dur">${r.duration}</span>
        <span class="mr-play-badge" aria-hidden="true">${ICONS.playSm}</span>
        <div class="mr-meta">
          <div class="mr-part">${r.shortLabel} · ${r.fpsLabel || "60 FPS"}</div>
          <div class="mr-title">${escapeHtml(r.title)}</div>
        </div>
      </button>
    `
  ).join("");

  rail.querySelectorAll("[data-open-reel-id]").forEach((btn) => {
    btn.addEventListener("click", () => openReelsOverlay(btn.dataset.openReelId));
  });
}

// ---------------- Sidebar Desktop Player ----------------
const sbFrame = document.getElementById("sb-player-frame");
const sbVideo = document.getElementById("reel-player");
const sbPlayBtn = document.getElementById("sb-play-btn");
const sbTapLayer = document.getElementById("sb-tap-layer");
const sbCenterInd = document.getElementById("sb-center-indicator");
const sbMuteBtn = document.getElementById("sb-mute-btn");
const sbSpeedBtn = document.getElementById("sb-speed-btn");
const sbTime = document.getElementById("sb-time");
const sbProgressWrap = document.getElementById("sb-progress-wrap");
const sbProgressFill = document.getElementById("sb-progress-fill");
const sbLoading = document.getElementById("sb-loading");
const sbError = document.getElementById("sb-error");
const sbRetryBtn = document.getElementById("sb-retry-btn");

function updateSidebarPlayUI() {
  const playing = !sbVideo.paused && !sbVideo.ended;
  sbFrame.classList.toggle("playing", playing);
  sbPlayBtn.innerHTML = playing ? ICONS.pauseSm : ICONS.playSm;
  sbPlayBtn.setAttribute("aria-label", playing ? "Pause reel" : "Play reel");
  sbCenterInd.innerHTML = playing ? ICONS.pause : ICONS.play;
}

function updateSidebarMuteUI() {
  sbVideo.muted = isMuted;
  sbMuteBtn.innerHTML = isMuted ? ICONS.volOff : ICONS.volOn;
  sbMuteBtn.setAttribute("aria-label", isMuted ? "Unmute reel" : "Mute reel");
}

function updateSidebarSpeedUI() {
  const sp = currentSpeed();
  sbVideo.playbackRate = sp;
  sbSpeedBtn.textContent = `${sp}×`;
}

function selectReel(id, autoplay = false) {
  const idx = REELS.findIndex((x) => x.id === id);
  if (idx === -1) return;
  const r = REELS[idx];
  activeReelId = id;

  sbError.hidden = true;
  sbLoading.hidden = !autoplay;
  sbVideo.poster = r.poster;
  if (sbVideo.getAttribute("src") !== r.src) {
    sbVideo.src = r.src;
    sbVideo.load();
  }
  sbVideo.playbackRate = currentSpeed();
  sbVideo.muted = isMuted;
  sbProgressFill.style.width = "0%";
  sbProgressWrap.setAttribute("aria-valuenow", "0");
  sbTime.textContent = `0:00 / ${r.duration}`;

  if (autoplay) {
    sbVideo.play().catch(() => {
      // Retry muted if browser blocks unmuted autoplay
      sbVideo.muted = true;
      sbVideo.play().catch(() => {});
    });
  }

  document.getElementById("sidebar-index-tag").textContent = `${idx + 1}/${REELS.length}`;
  document.getElementById("np-badge").textContent = r.badge;
  document.getElementById("np-dur").textContent = r.duration;
  document.getElementById("np-title").textContent = r.title;
  document.getElementById("np-note").textContent = r.note;

  const linksWrap = document.getElementById("np-note-links");
  linksWrap.innerHTML = (r.relatedNotes || [])
    .map((nid) => {
      const note = PYQS.find((p) => p.id === nid);
      if (!note) return "";
      return `<button type="button" class="np-note-chip" data-open-note="${nid}">📷 ${nid.toUpperCase()} Note</button>`;
    })
    .join("");
  linksWrap.querySelectorAll("[data-open-note]").forEach((b) => {
    b.addEventListener("click", () => openNoteLightbox(b.dataset.openNote, r.relatedNotes));
  });

  renderQueue();
  updateSidebarPlayUI();
}

function toggleSidebarPlay() {
  if (sbVideo.paused || sbVideo.ended) {
    sbVideo.play().catch(() => {
      sbVideo.muted = true;
      isMuted = true;
      updateSidebarMuteUI();
      sbVideo.play().catch(() => {});
    });
  } else {
    sbVideo.pause();
  }
}

function renderQueue() {
  const qEl = document.getElementById("reel-queue");
  const hint = document.getElementById("queue-hint");
  if (hint) hint.textContent = autoNext ? "Auto-play next" : "Loop current";
  qEl.innerHTML = REELS.map(
    (r, idx) => `
      <button type="button" class="queue-item ${r.id === activeReelId ? "active" : ""}" data-reel="${r.id}">
        <img src="${r.poster}" alt="${escapeHtml(r.title)}" class="q-thumb" />
        <div class="q-info">
          <div class="q-part">
            <span>${r.shortLabel || `PART 0${idx + 1}`} · ${r.fpsLabel || "60 FPS"}</span>
            ${savedReels.has(r.id) ? '<span title="Saved">★</span>' : ""}
          </div>
          <div class="q-title">${escapeHtml(r.title)}</div>
        </div>
        <span class="q-dur">${r.duration}</span>
      </button>
    `
  ).join("");

  qEl.querySelectorAll(".queue-item").forEach((btn) => {
    btn.addEventListener("click", () => selectReel(btn.dataset.reel, true));
  });
}

function bindProgressScrub(wrapEl, getVideo, onSeek) {
  let dragging = false;
  const seekAt = (clientX) => {
    const v = getVideo();
    if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return;
    const rect = wrapEl.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    v.currentTime = ratio * v.duration;
    if (onSeek) onSeek(ratio * 100);
  };
  wrapEl.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    dragging = true;
    wrapEl.setPointerCapture?.(e.pointerId);
    seekAt(e.clientX);
  });
  wrapEl.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    e.stopPropagation();
    seekAt(e.clientX);
  });
  wrapEl.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    e.stopPropagation();
  });
  wrapEl.addEventListener("pointercancel", () => {
    dragging = false;
  });
}

sbTapLayer.addEventListener("click", toggleSidebarPlay);
sbPlayBtn.addEventListener("click", toggleSidebarPlay);
sbMuteBtn.addEventListener("click", () => {
  isMuted = !isMuted;
  localStorage.setItem("brodev_muted", JSON.stringify(isMuted));
  updateSidebarMuteUI();
  syncOverlayControls();
});
sbSpeedBtn.addEventListener("click", () => {
  cycleSpeed();
});
sbRetryBtn.addEventListener("click", () => {
  sbError.hidden = true;
  sbLoading.hidden = false;
  sbVideo.load();
  sbVideo.play().catch(() => {});
});
bindProgressScrub(
  sbProgressWrap,
  () => sbVideo,
  (pct) => {
    sbProgressFill.style.width = `${pct}%`;
    sbProgressWrap.setAttribute("aria-valuenow", String(Math.round(pct)));
  }
);
sbProgressWrap.addEventListener("keydown", (e) => {
  if (!Number.isFinite(sbVideo.duration)) return;
  if (e.key === "ArrowRight") sbVideo.currentTime = Math.min(sbVideo.duration, sbVideo.currentTime + 5);
  if (e.key === "ArrowLeft") sbVideo.currentTime = Math.max(0, sbVideo.currentTime - 5);
});

sbVideo.addEventListener("play", updateSidebarPlayUI);
sbVideo.addEventListener("pause", updateSidebarPlayUI);
sbVideo.addEventListener("waiting", () => { sbLoading.hidden = false; });
sbVideo.addEventListener("canplay", () => { sbLoading.hidden = true; });
sbVideo.addEventListener("playing", () => { sbLoading.hidden = true; sbError.hidden = true; });
sbVideo.addEventListener("error", () => { sbLoading.hidden = true; sbError.hidden = false; });
sbVideo.addEventListener("timeupdate", () => {
  const dur = sbVideo.duration;
  const r = REELS.find((x) => x.id === activeReelId);
  if (Number.isFinite(dur) && dur > 0) {
    const pct = (sbVideo.currentTime / dur) * 100;
    sbProgressFill.style.width = `${pct}%`;
    sbProgressWrap.setAttribute("aria-valuenow", String(Math.round(pct)));
    sbTime.textContent = `${formatTime(sbVideo.currentTime)} / ${formatTime(dur)}`;
  } else if (r) {
    sbTime.textContent = `0:00 / ${r.duration}`;
  }
});
sbVideo.addEventListener("ended", () => {
  if (autoNext) {
    const idx = REELS.findIndex((x) => x.id === activeReelId);
    const next = REELS[(idx + 1) % REELS.length];
    selectReel(next.id, true);
  } else {
    sbVideo.currentTime = 0;
    sbVideo.play().catch(() => {});
  }
});

function cycleSpeed() {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  const sp = currentSpeed();
  localStorage.setItem("brodev_speed", JSON.stringify(sp));
  updateSidebarSpeedUI();
  document.querySelectorAll("#ro-feed video").forEach((v) => {
    v.playbackRate = sp;
  });
  syncOverlayControls();
  showToast(`Playback speed: ${sp}×`);
}

// ---------------- Fullscreen Reels Theater ----------------
function renderReelsOverlay() {
  const feed = document.getElementById("ro-feed");
  const dots = document.getElementById("ro-dots");

  dots.innerHTML = REELS.map(
    (r, i) => `<span class="ro-dot ${r.id === activeReelId ? "active" : ""}" data-dot-idx="${i}"></span>`
  ).join("");

  feed.innerHTML = REELS.map(
    (r, idx) => `
      <div class="ro-slide" data-slide="${r.id}" data-idx="${idx}">
        <div class="ro-stage">
          <div class="ro-card paused" data-card="${r.id}">
            <video
              playsinline
              webkit-playsinline
              preload="${idx === 0 ? "auto" : "metadata"}"
              poster="${r.poster}"
              src="${r.src}"
              data-video="${r.id}"
            ></video>

            <button type="button" class="ro-tap-area" data-tap="${r.id}" aria-label="Play or pause ${escapeHtml(r.title)}"></button>

            <div class="ro-play-burst" aria-hidden="true">${ICONS.play}</div>

            <div class="ro-loading" hidden aria-hidden="true"><span class="spinner"></span></div>

            <div class="ro-error" hidden>
              <span>Couldn't load this reel</span>
              <button type="button" data-retry="${r.id}">Retry</button>
            </div>

            <div class="ro-scrub-bar" data-scrub="${r.id}" role="slider" aria-label="Seek reel progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
              <div class="ro-scrub-track">
                <div class="ro-scrub-fill" data-fill="${r.id}"></div>
              </div>
            </div>
          </div>

          <div class="ro-rail" aria-label="Reel actions">
            <button type="button" class="ro-act-btn" data-act="mute" aria-label="Toggle sound">
              <span class="ro-act-ico">${isMuted ? ICONS.volOff : ICONS.volOn}</span>
              <span>${isMuted ? "Muted" : "Sound"}</span>
            </button>
            <button type="button" class="ro-act-btn speed-btn" data-act="speed" aria-label="Playback speed">
              <span class="ro-act-ico mono">${currentSpeed()}×</span>
              <span>Speed</span>
            </button>
            <button type="button" class="ro-act-btn" data-act="notes" data-from-reel="${r.id}" aria-label="Open short notes for this reel">
              <span class="ro-act-ico">${ICONS.notes}</span>
              <span>Notes</span>
            </button>
            <button type="button" class="ro-act-btn ${savedReels.has(r.id) ? "active" : ""}" data-act="save" data-reel-id="${r.id}" aria-label="Save reel">
              <span class="ro-act-ico">${savedReels.has(r.id) ? ICONS.bookmarkFill : ICONS.bookmark}</span>
              <span>${savedReels.has(r.id) ? "Saved" : "Save"}</span>
            </button>
            <button type="button" class="ro-act-btn" data-act="share" data-reel-id="${r.id}" aria-label="Share reel link">
              <span class="ro-act-ico">${ICONS.share}</span>
              <span>Share</span>
            </button>
          </div>

          <div class="ro-meta">
            <div class="ro-meta-chips">
              <span class="ro-pill">${r.badge}</span>
              <span class="ro-time-badge" data-time="${r.id}">0:00 / ${r.duration}</span>
            </div>
            <div class="ro-title">${escapeHtml(r.title)}</div>
            <div class="ro-note">${escapeHtml(r.note)}</div>
            <div class="ro-note-links">
              ${(r.relatedNotes || [])
                .map(
                  (nid) =>
                    `<button type="button" class="ro-note-chip" data-reel-note="${nid}" data-from-reel="${r.id}">📷 ${nid.toUpperCase()} Short Note</button>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>
    `
  ).join("");

  // Bind each slide video cleanly
  feed.querySelectorAll(".ro-slide").forEach((slide) => {
    const id = slide.dataset.slide;
    const v = slide.querySelector("video");
    const card = slide.querySelector(".ro-card");
    const burst = slide.querySelector(".ro-play-burst");
    const loading = slide.querySelector(".ro-loading");
    const errorBox = slide.querySelector(".ro-error");
    const fill = slide.querySelector(`[data-fill="${id}"]`);
    const timeEl = slide.querySelector(`[data-time="${id}"]`);
    const scrub = slide.querySelector(`[data-scrub="${id}"]`);
    const r = REELS.find((x) => x.id === id);

    let burstTimer = null;
    const flashBurst = (iconHtml) => {
      burst.innerHTML = iconHtml;
      card.classList.add("show-burst");
      clearTimeout(burstTimer);
      burstTimer = setTimeout(() => card.classList.remove("show-burst"), 520);
    };

    const togglePlay = () => {
      if (v.paused || v.ended) {
        v.muted = isMuted;
        v.play()
          .then(() => {
            document.getElementById("ro-unmute-toast").hidden = !v.muted;
          })
          .catch(() => {
            v.muted = true;
            document.getElementById("ro-unmute-toast").hidden = false;
            v.play().catch(() => {});
          });
        flashBurst(ICONS.play);
      } else {
        v.pause();
        flashBurst(ICONS.pause);
      }
    };

    slide.querySelector(`[data-tap="${id}"]`).addEventListener("click", togglePlay);
    slide.querySelector(`[data-retry="${id}"]`).addEventListener("click", () => {
      errorBox.hidden = true;
      loading.hidden = false;
      v.load();
      v.play().catch(() => {});
    });

    bindProgressScrub(
      scrub,
      () => v,
      (pct) => {
        fill.style.width = `${pct}%`;
        scrub.setAttribute("aria-valuenow", String(Math.round(pct)));
      }
    );

    v.addEventListener("play", () => card.classList.remove("paused"));
    v.addEventListener("pause", () => card.classList.add("paused"));
    v.addEventListener("waiting", () => { loading.hidden = false; });
    v.addEventListener("canplay", () => { loading.hidden = true; });
    v.addEventListener("playing", () => { loading.hidden = true; errorBox.hidden = true; });
    v.addEventListener("error", () => { loading.hidden = true; errorBox.hidden = false; });
    v.addEventListener("timeupdate", () => {
      if (Number.isFinite(v.duration) && v.duration > 0) {
        const pct = (v.currentTime / v.duration) * 100;
        fill.style.width = `${pct}%`;
        scrub.setAttribute("aria-valuenow", String(Math.round(pct)));
        timeEl.textContent = `${formatTime(v.currentTime)} / ${formatTime(v.duration)}`;
      } else if (r) {
        timeEl.textContent = `0:00 / ${r.duration}`;
      }
    });
    v.addEventListener("ended", () => {
      if (autoNext) {
        const idx = REELS.findIndex((x) => x.id === id);
        if (idx < REELS.length - 1) {
          goToReelIndex(idx + 1);
          return;
        }
      }
      v.currentTime = 0;
      v.play().catch(() => {});
    });
  });

  // Note chips inside overlay
  feed.querySelectorAll("[data-reel-note]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const reel = REELS.find((x) => x.id === btn.dataset.fromReel);
      pauseAllOverlayVideos();
      openNoteLightbox(btn.dataset.reelNote, reel ? reel.relatedNotes : null);
    });
  });

  // Right rail actions
  feed.querySelectorAll(".ro-act-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const act = btn.dataset.act;
      if (act === "mute") {
        toggleOverlayMute();
      } else if (act === "speed") {
        cycleSpeed();
      } else if (act === "notes") {
        const reel = REELS.find((x) => x.id === btn.dataset.fromReel);
        if (reel && reel.relatedNotes.length) {
          pauseAllOverlayVideos();
          openNoteLightbox(reel.relatedNotes[0], reel.relatedNotes);
        }
      } else if (act === "save") {
        const id = btn.dataset.reelId;
        if (savedReels.has(id)) {
          savedReels.delete(id);
          showToast("Removed from saved reels");
        } else {
          savedReels.add(id);
          showToast("Reel saved!");
        }
        saveBookmarks();
      } else if (act === "share") {
        shareLink(`${window.location.origin}${window.location.pathname}?reel=${btn.dataset.reelId}`);
      }
    });
  });
}

function pauseAllOverlayVideos() {
  document.querySelectorAll("#ro-feed video").forEach((v) => v.pause());
}

function playOverlaySlide(id) {
  if (!overlayOpen) return;
  activeReelId = id;
  const idx = REELS.findIndex((x) => x.id === id);
  updateOverlayHeader(idx);

  document.querySelectorAll("#ro-feed .ro-slide").forEach((slide) => {
    const v = slide.querySelector("video");
    if (slide.dataset.slide === id) {
      v.playbackRate = currentSpeed();
      v.muted = isMuted;
      v.play()
        .then(() => {
          document.getElementById("ro-unmute-toast").hidden = !v.muted;
        })
        .catch(() => {
          // Browser autoplay policy fallback: play muted and invite user to unmute
          v.muted = true;
          isMuted = true;
          syncOverlayControls();
          updateSidebarMuteUI();
          document.getElementById("ro-unmute-toast").hidden = false;
          v.play().catch(() => {});
        });
    } else {
      v.pause();
    }
  });
}

function toggleOverlayMute(forceUnmute = false) {
  isMuted = forceUnmute ? false : !isMuted;
  localStorage.setItem("brodev_muted", JSON.stringify(isMuted));
  document.querySelectorAll("#ro-feed video").forEach((v) => {
    v.muted = isMuted;
  });
  updateSidebarMuteUI();
  syncOverlayControls();
  document.getElementById("ro-unmute-toast").hidden = true;
  if (overlayOpen) {
    const activeVid = document.querySelector(`#ro-feed video[data-video="${activeReelId}"]`);
    if (activeVid && activeVid.paused) activeVid.play().catch(() => {});
  }
}

function updateOverlayHeader(idx) {
  const safeIdx = Math.max(0, Math.min(REELS.length - 1, idx));
  document.getElementById("ro-counter").textContent = `${String(safeIdx + 1).padStart(2, "0")} / ${String(REELS.length).padStart(2, "0")}`;
  document.getElementById("ro-prev").disabled = safeIdx === 0;
  document.getElementById("ro-next").disabled = safeIdx === REELS.length - 1;
  document.querySelectorAll("#ro-dots .ro-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === safeIdx);
  });
}

function syncOverlayControls() {
  const autoBtn = document.getElementById("ro-auto-btn");
  if (autoBtn) {
    autoBtn.setAttribute("aria-pressed", String(autoNext));
    autoBtn.textContent = `Auto-Next: ${autoNext ? "ON" : "OFF"}`;
  }
  const topMute = document.getElementById("ro-top-mute");
  if (topMute) {
    topMute.textContent = isMuted ? "Muted" : "Sound On";
    topMute.setAttribute("aria-pressed", String(!isMuted));
  }
  document.querySelectorAll('#ro-feed [data-act="mute"]').forEach((btn) => {
    btn.querySelector(".ro-act-ico").innerHTML = isMuted ? ICONS.volOff : ICONS.volOn;
    btn.querySelector("span:last-child").textContent = isMuted ? "Muted" : "Sound";
  });
  document.querySelectorAll('#ro-feed [data-act="speed"]').forEach((btn) => {
    btn.querySelector(".ro-act-ico").textContent = `${currentSpeed()}×`;
  });
  document.querySelectorAll('#ro-feed [data-act="save"]').forEach((btn) => {
    const isSaved = savedReels.has(btn.dataset.reelId);
    btn.classList.toggle("active", isSaved);
    btn.querySelector(".ro-act-ico").innerHTML = isSaved ? ICONS.bookmarkFill : ICONS.bookmark;
    btn.querySelector("span:last-child").textContent = isSaved ? "Saved" : "Save";
  });
}

function goToReelIndex(idx) {
  const clamped = Math.max(0, Math.min(REELS.length - 1, idx));
  const target = document.querySelector(`#ro-feed [data-slide="${REELS[clamped].id}"]`);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function initSlideObserver() {
  if (slideObserver) slideObserver.disconnect();
  const feed = document.getElementById("ro-feed");
  slideObserver = new IntersectionObserver(
    (entries) => {
      if (!overlayOpen || lbOpen) return;
      let best = null;
      for (const entry of entries) {
        if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
          best = entry;
        }
      }
      if (best && best.intersectionRatio >= 0.55) {
        const id = best.target.dataset.slide;
        if (id !== activeReelId || document.querySelector(`#ro-feed video[data-video="${id}"]`)?.paused) {
          playOverlaySlide(id);
        }
      }
    },
    { root: feed, threshold: [0.55, 0.75] }
  );
  feed.querySelectorAll(".ro-slide").forEach((s) => slideObserver.observe(s));
}

function openReelsOverlay(scrollToId = activeReelId) {
  const overlay = document.getElementById("reels-overlay");
  sbVideo.pause();
  overlayOpen = true;
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("reels-open");
  setActiveNav("reels");
  syncOverlayControls();

  const target = overlay.querySelector(`[data-slide="${scrollToId}"]`);
  if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
  initSlideObserver();
  requestAnimationFrame(() => playOverlaySlide(scrollToId));
}

function closeReelsOverlay(nextNav = "home") {
  if (!overlayOpen) {
    setActiveNav(nextNav);
    return;
  }
  const overlay = document.getElementById("reels-overlay");
  pauseAllOverlayVideos();
  if (slideObserver) slideObserver.disconnect();
  overlayOpen = false;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.getElementById("ro-unmute-toast").hidden = true;
  document.body.classList.remove("reels-open");
  selectReel(activeReelId, false);
  setActiveNav(nextNav);
}

// ---------------- Short Notes Gallery ----------------
function renderNotesGallery() {
  const grid = document.getElementById("notes-grid");
  const status = document.getElementById("notes-status");
  const q = searchTerm.trim().toLowerCase();

  const filtered = PYQS.filter((item) => {
    const matchSubj = notesSubjFilter === "ALL" || item.subj === notesSubjFilter;
    return matchSubj && matchesSearch(item, q);
  });

  if (q) {
    status.hidden = false;
    status.textContent = `Showing ${filtered.length} short note${filtered.length === 1 ? "" : "s"} matching "${searchTerm.trim()}"`;
  } else {
    status.hidden = true;
  }

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No short-note pics matched "${escapeHtml(searchTerm)}". Try "Kernel", "PEAS", "BFS", or "Qubit".</div>`;
    return;
  }

  const listIds = filtered.map((x) => x.id);
  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="note-card">
        <button type="button" class="note-thumb-btn" data-zoom-note="${item.id}" aria-label="View full short note for ${escapeHtml(item.noteTitle)}">
          <img src="${item.noteImg}" alt="${escapeHtml(item.noteTitle)} short note cheat sheet" loading="lazy" width="1200" height="1000" />
          <div class="note-hover-bar">
            <span class="note-zoom-pill">🔍 Zoom Note</span>
          </div>
        </button>
        <div class="note-body">
          <div class="note-meta-row">
            <span class="pill ${subjPillClass(item.subj)}">${item.subj} · ${item.unit}</span>
            <span class="pill pill-marks">${item.marks}</span>
          </div>
          <h3 class="note-title">${escapeHtml(item.noteTitle)}</h3>
          <div class="note-actions">
            <button type="button" class="note-action-link" data-jump-pyq="${item.id}">PYQ Answer →</button>
            <a class="note-save-btn" href="${item.noteImg}" download="brodev-${item.id}-short-note.webp">Save ↓</a>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll("[data-zoom-note]").forEach((btn) => {
    btn.addEventListener("click", () => openNoteLightbox(btn.dataset.zoomNote, listIds));
  });
  grid.querySelectorAll("[data-jump-pyq]").forEach((btn) => {
    btn.addEventListener("click", () => jumpToPyq(btn.dataset.jumpPyq));
  });
}

// ---------------- PYQ Vault ----------------
function renderPyqs(autoExpandId = null) {
  const list = document.getElementById("pyq-list");
  const status = document.getElementById("pyq-status");
  const q = searchTerm.trim().toLowerCase();

  const filtered = PYQS.filter((item) => {
    const matchSubj = activeSubjFilter === "ALL" || item.subj === activeSubjFilter;
    return matchSubj && matchesSearch(item, q);
  });

  if (q) {
    status.hidden = false;
    status.textContent = `Showing ${filtered.length} PYQ${filtered.length === 1 ? "" : "s"} matching "${searchTerm.trim()}"`;
  } else {
    status.hidden = true;
  }

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">No PYQs matched "${escapeHtml(searchTerm)}". Try searching "Kernel", "Dual", "BFS", or "Qubit".</div>`;
    return;
  }

  const filteredIds = filtered.map((x) => x.id);
  list.innerHTML = filtered
    .map((item) => {
      const done = revisedSet.has(item.id);
      const isOpen = autoExpandId === item.id;
      return `
        <article class="pyq-card ${done ? "revised" : ""} ${isOpen ? "open" : ""}" id="card-${item.id}">
          <div class="pyq-head" data-toggle="${item.id}" role="button" tabindex="0" aria-expanded="${isOpen}">
            <div>
              <div class="pyq-meta">
                <span class="pill ${subjPillClass(item.subj)}">${item.subj} · ${item.unit}</span>
                <span class="pill pill-marks">${item.marks}</span>
                <span class="pill pill-pic">📷 Note Pic</span>
                <span class="pill">${item.year}</span>
              </div>
              <h3 class="pyq-q">${escapeHtml(item.q)}</h3>
            </div>
            <div class="pyq-actions">
              <button type="button" class="check-btn ${done ? "done" : ""}" data-check="${item.id}">${done ? "✓ REVISED" : "MARK DONE"}</button>
              <span class="expand-icon" aria-hidden="true">${isOpen ? "−" : "+"}</span>
            </div>
          </div>
          <div class="pyq-body">
            <div class="pyq-note-box">
              <div class="pyq-note-bar">
                <span class="pyq-note-label">Visual Short Note · ${escapeHtml(item.noteTitle)}</span>
                <div class="pyq-note-btns">
                  <button type="button" class="mini-btn" data-zoom-note="${item.id}">🔍 Zoom</button>
                  <a class="mini-btn mini-btn-accent" href="${item.noteImg}" download="brodev-${item.id}-short-note.webp">Save Pic ↓</a>
                  ${
                    item.reelId
                      ? `<button type="button" class="mini-btn" data-watch-reel="${item.reelId}">▶ Watch Reel</button>`
                      : ""
                  }
                </div>
              </div>
              <button type="button" class="pyq-note-img-btn" data-zoom-note="${item.id}" aria-label="Zoom short note image">
                <img src="${item.noteImg}" alt="${escapeHtml(item.noteTitle)} exam short note" loading="lazy" width="1200" height="1000" />
              </button>
            </div>

            <div class="ans-label">Exam Answer Blueprint</div>
            <ul class="ans-points">
              ${item.points.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
            </ul>
            <div class="pyq-foot-cues">
              <div class="diagram-cue">Diagram Cue: ${escapeHtml(item.diagram)}</div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  const toggleCard = (id) => {
    const card = document.getElementById(`card-${id}`);
    if (!card) return;
    const isOpen = card.classList.toggle("open");
    card.querySelector(".expand-icon").textContent = isOpen ? "−" : "+";
    card.querySelector("[data-toggle]").setAttribute("aria-expanded", String(isOpen));
  };

  list.querySelectorAll("[data-toggle]").forEach((head) => {
    head.addEventListener("click", (e) => {
      if (e.target.closest("[data-check]")) return;
      toggleCard(head.dataset.toggle);
    });
    head.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (e.target.closest("[data-check]")) return;
        e.preventDefault();
        toggleCard(head.dataset.toggle);
      }
    });
  });

  list.querySelectorAll("[data-check]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.dataset.check;
      if (revisedSet.has(id)) {
        revisedSet.delete(id);
        showToast("Marked as pending");
      } else {
        revisedSet.add(id);
        showToast("Marked as revised ✓");
      }
      saveRevised();
      const openIds = new Set([...list.querySelectorAll(".pyq-card.open")].map((c) => c.id.replace("card-", "")));
      renderPyqs();
      openIds.forEach((oid) => {
        const c = document.getElementById(`card-${oid}`);
        if (c) {
          c.classList.add("open");
          c.querySelector(".expand-icon").textContent = "−";
          c.querySelector("[data-toggle]").setAttribute("aria-expanded", "true");
        }
      });
    });
  });

  list.querySelectorAll("[data-zoom-note]").forEach((btn) => {
    btn.addEventListener("click", () => openNoteLightbox(btn.dataset.zoomNote, filteredIds));
  });
  list.querySelectorAll("[data-watch-reel]").forEach((btn) => {
    btn.addEventListener("click", () => openReelsOverlay(btn.dataset.watchReel));
  });
}

function jumpToPyq(id) {
  const item = PYQS.find((x) => x.id === id);
  if (!item) return;
  closeNoteLightbox();
  if (overlayOpen) closeReelsOverlay("pyqs");
  if (activeSubjFilter !== "ALL" && activeSubjFilter !== item.subj) {
    activeSubjFilter = item.subj;
    document.querySelectorAll("#pyq-filters .filter-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.subj === activeSubjFilter);
    });
  }
  renderPyqs(id);
  setActiveNav("pyqs");
  setTimeout(() => {
    document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 40);
}

// ---------------- Short-Note Fullscreen Lightbox ----------------
const lbEl = document.getElementById("note-lightbox");
const lbImg = document.getElementById("lb-img");
const lbImgWrap = document.getElementById("lb-img-wrap");
const lbZoomBtn = document.getElementById("lb-zoom-btn");
const lbOpenReelBtn = document.getElementById("lb-open-reel-btn");

function setLightboxZoom(zoomed) {
  lbImgWrap.classList.toggle("zoomed", zoomed);
  lbZoomBtn.setAttribute("aria-pressed", String(zoomed));
  lbZoomBtn.textContent = zoomed ? "Fit Screen" : "Zoom";
}

function renderLightboxItem() {
  const id = lbItems[lbIndex];
  const item = PYQS.find((x) => x.id === id);
  if (!item) return;

  setLightboxZoom(false);
  lbImg.src = item.noteImg;
  lbImg.alt = `${item.noteTitle} exam short note`;
  document.getElementById("lb-pill").textContent = `${item.subj} · ${item.unit.toUpperCase()} · ${item.marks}`;
  document.getElementById("lb-title").textContent = item.noteTitle;
  document.getElementById("lb-counter").textContent = `${lbIndex + 1} / ${lbItems.length}`;
  document.getElementById("lb-caption").textContent = item.noteCaption;

  const dl = document.getElementById("lb-download-btn");
  dl.href = item.noteImg;
  dl.download = `brodev-${item.id}-short-note.webp`;

  document.getElementById("lb-prev").style.display = lbItems.length > 1 ? "grid" : "none";
  document.getElementById("lb-next").style.display = lbItems.length > 1 ? "grid" : "none";

  if (item.reelId) {
    lbOpenReelBtn.hidden = false;
    lbOpenReelBtn.onclick = () => {
      closeNoteLightbox();
      openReelsOverlay(item.reelId);
    };
  } else {
    lbOpenReelBtn.hidden = true;
  }

  document.getElementById("lb-open-pyq-btn").onclick = () => jumpToPyq(item.id);
}

function openNoteLightbox(id, contextIds = null) {
  lbItems = contextIds && contextIds.length ? [...contextIds] : PYQS.map((p) => p.id);
  const idx = lbItems.indexOf(id);
  lbIndex = idx >= 0 ? idx : 0;
  lbOpen = true;
  lbEl.classList.add("open");
  lbEl.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
  renderLightboxItem();
}

function closeNoteLightbox() {
  if (!lbOpen) return;
  lbOpen = false;
  lbEl.classList.remove("open");
  lbEl.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");
  setLightboxZoom(false);
  if (overlayOpen) {
    playOverlaySlide(activeReelId);
  }
}

function stepLightbox(delta) {
  if (lbItems.length <= 1) return;
  lbIndex = (lbIndex + delta + lbItems.length) % lbItems.length;
  renderLightboxItem();
}

document.getElementById("lb-backdrop").addEventListener("click", closeNoteLightbox);
document.getElementById("lb-close").addEventListener("click", closeNoteLightbox);
document.getElementById("lb-prev").addEventListener("click", () => stepLightbox(-1));
document.getElementById("lb-next").addEventListener("click", () => stepLightbox(1));
lbZoomBtn.addEventListener("click", () => setLightboxZoom(!lbImgWrap.classList.contains("zoomed")));
lbImg.addEventListener("click", () => setLightboxZoom(!lbImgWrap.classList.contains("zoomed")));

function shareLink(url) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(url)
      .then(() => showToast("Link copied to clipboard!"))
      .catch(() => showToast("Copy failed — copy URL from bar"));
  } else {
    showToast("Link ready: " + url);
  }
}

// ---------------- Scroll Spy ----------------
function initScrollSpy() {
  const sections = ["top", "subjects", "notes", "pyqs"].map((id) => document.getElementById(id)).filter(Boolean);
  const navMap = { top: "home", subjects: "subjects", notes: "notes", pyqs: "pyqs" };
  const spy = new IntersectionObserver(
    (entries) => {
      if (overlayOpen || lbOpen) return;
      for (const e of entries) {
        if (e.isIntersecting) {
          setActiveNav(navMap[e.target.id] || "home");
        }
      }
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );
  sections.forEach((s) => spy.observe(s));
}

// ---------------- Global Keyboard Shortcuts ----------------
document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea")) {
    if (e.key === "Escape") {
      e.target.blur();
    }
    return;
  }

  if (lbOpen) {
    if (e.key === "Escape") closeNoteLightbox();
    if (e.key === "ArrowRight") stepLightbox(1);
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key.toLowerCase() === "z") setLightboxZoom(!lbImgWrap.classList.contains("zoomed"));
    return;
  }

  if (overlayOpen) {
    const idx = REELS.findIndex((x) => x.id === activeReelId);
    const activeVid = document.querySelector(`#ro-feed video[data-video="${activeReelId}"]`);
    if (e.key === "Escape") {
      closeReelsOverlay("home");
    } else if (e.key === "ArrowDown" || e.key.toLowerCase() === "j") {
      e.preventDefault();
      goToReelIndex(idx + 1);
    } else if (e.key === "ArrowUp" || e.key.toLowerCase() === "k") {
      e.preventDefault();
      goToReelIndex(idx - 1);
    } else if (e.key === " ") {
      e.preventDefault();
      if (activeVid) {
        if (activeVid.paused) activeVid.play().catch(() => {});
        else activeVid.pause();
      }
    } else if (e.key.toLowerCase() === "m") {
      toggleOverlayMute();
    } else if (e.key === "ArrowRight" && activeVid && Number.isFinite(activeVid.duration)) {
      activeVid.currentTime = Math.min(activeVid.duration, activeVid.currentTime + 5);
    } else if (e.key === "ArrowLeft" && activeVid) {
      activeVid.currentTime = Math.max(0, activeVid.currentTime - 5);
    } else if (e.key.toLowerCase() === "n") {
      const r = REELS[idx];
      if (r && r.relatedNotes.length) {
        pauseAllOverlayVideos();
        openNoteLightbox(r.relatedNotes[0], r.relatedNotes);
      }
    }
  }
});

// ---------------- Wire Controls & Init ----------------
document.getElementById("stat-reels").textContent = REELS.length;
document.getElementById("nav-reels-count").textContent = REELS.length;
document.getElementById("stat-notes").textContent = PYQS.length;
document.getElementById("stat-pyqs").textContent = PYQS.length;

saveRevised();
updateSidebarMuteUI();
updateSidebarSpeedUI();
renderSubjects();
renderMobileReelsRail();
renderReelsOverlay();
selectReel(activeReelId, false);
renderNotesGallery();
renderPyqs();
initScrollSpy();

document.querySelectorAll("[data-open-reels]").forEach((btn) => {
  btn.addEventListener("click", () => openReelsOverlay(activeReelId));
});
document.getElementById("ro-close").addEventListener("click", () => closeReelsOverlay("home"));
document.getElementById("ro-prev").addEventListener("click", () => {
  goToReelIndex(REELS.findIndex((x) => x.id === activeReelId) - 1);
});
document.getElementById("ro-next").addEventListener("click", () => {
  goToReelIndex(REELS.findIndex((x) => x.id === activeReelId) + 1);
});
document.getElementById("ro-auto-btn").addEventListener("click", () => {
  autoNext = !autoNext;
  localStorage.setItem("brodev_autonext", JSON.stringify(autoNext));
  syncOverlayControls();
  renderQueue();
  showToast(autoNext ? "Auto-Next enabled" : "Loop current reel enabled");
});
document.getElementById("ro-top-mute").addEventListener("click", () => toggleOverlayMute());
document.getElementById("ro-unmute-toast").addEventListener("click", () => toggleOverlayMute(true));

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

document.querySelectorAll("#notes-filters .filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => setNotesFilter(btn.dataset.subj));
});
document.querySelectorAll("#pyq-filters .filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => setPyqFilter(btn.dataset.subj));
});

const searchInput = document.getElementById("search-input");
const searchClear = document.getElementById("search-clear");
searchInput.addEventListener("input", (e) => {
  searchTerm = e.target.value;
  searchClear.hidden = !searchTerm.trim();
  renderNotesGallery();
  renderPyqs();
});
searchClear.addEventListener("click", () => {
  searchTerm = "";
  searchInput.value = "";
  searchClear.hidden = true;
  renderNotesGallery();
  renderPyqs();
  searchInput.focus();
});

// Deep links (?reel=os-p2 or ?note=qc-q1)
const params = new URLSearchParams(window.location.search);
const deepReel = params.get("reel");
const deepNote = params.get("note");
if (deepReel && REELS.some((r) => r.id === deepReel)) {
  openReelsOverlay(deepReel);
} else if (deepNote && PYQS.some((p) => p.id === deepNote)) {
  openNoteLightbox(deepNote);
}
