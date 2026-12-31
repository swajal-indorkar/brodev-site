# RTMNU B.Tech CSE — IV Semester (NEP) Official Syllabus & Timetable Roadmap

Sources from Google Drive:
- **`9 Computer Science & Engineering_1.pdf`** (`1Hm4XGXWgjz1cP_1JavxSsb2C3MiS3kDU`, modified 2026-12-26)
- **`Time Table CSE 26-27 sem IV.pdf`** (`1bZc2sK-hy6pOajofNIYNkxJm9kdXpU2k`, GNIT Nagpur, Session 2026-27 EVEN)
- **`NEP - Syllabus 3rd and 4th Semester_copy.pdf`** (`1AbPG0kyRr8gJm9OlB8OyxtCdY1Z3czds`)

---

## 1. Overall Status Summary (`bro.dev`)
| Subject | Code | Units | Video Status | Notes Status |
| --- | --- | --- | --- | --- |
| **Operating System** | `BCSE4T12` *(TH says BCSE4T11)* | 5 | **U1: P1 Posted, P2 & P3 Ready (not on IG)** · **U2: CPU Sched Posted + P2 Posted (`/reel/DhiP7h9Pjan/` · YT `MD8uXdDuffg`)** · **U3-A Posted (`/reel/Dhm1KF2B2vR/` · YT `XNkj9_9As4w`)** · U3-B, U4–U5 Pending | **9** Done (`os-q1..q9`) |
| **Artificial Intelligence** | `BCSE4T13` *(TH says BCSE4T12)* | 5 | **U1 Posted (Bunty 3D)** · **U2-A Posted (BFS/DFS/A\*)** · **U2-B Posted (`Dhc7hVmBdx1`)** · U3–U5 Pending | **4** Done (`ai-q3` U1, `ai-q2` & `ai-q4` U2, `ai-q1` U4) |
| **Quantum Computing** | `BMD4T14` | 4 | **U1-A Posted (`/reel/DhdIQDTJwti/`)** · **U2-A Posted (`/reel/DhftT4my69x/` · YT `cP8VoTPgVbo`)** · U1-B, U2-B/C, U3–U4 Pending | **3** Done (`qc-q1` U1, `qc-q2/q3` U2) |
| **Technical Report Writing** | `BAE4T02` | 4 | 0/4 Pending | Pending |
| **Economics & Entrepreneurship** | `BHM4T02` | 4 | 0/4 Pending | Pending |
| **Universal Human Values** | `BVE4T02` | 4 | 0/4 Pending | Pending |
| **OE-II (Biomedical Engg on TT)** | `BOE4T02` *(basket mismatch noted)* | — | Pending | Pending |
| **OS Lab** | `BCSE4P12` | 10 prac | Pending | Pending |
| **AI Lab** | `BCSE4P13` | 10 prac | Pending | Pending |
| **Hardware & Networking Lab** | `BVE4P02` | 12 exp | Pending | Pending |

> **Important discrepancies noticed in official docs:**
> 1. **Intelligent Agents & PEAS (`ai-q1`)** is actually in **AI Unit 4** in the official syllabus (**fixed** — `data.js` already places `ai-q1` in `Unit 4`).
> 2. **OE-II mismatch:** College Timetable lists **Biomedical Engineering (`BE`, Prof. Jagruti Ghatole)**, while the generic syllabus PDF basket lists Computer Networks (`BOE4T01`), Cyber Laws (`BOE4T02`), Operating System (`BOE4T03`).
> 3. **Subject code typo in syllabus PDF:** Scheme page uses `BCSE4T12` (OS) / `BCSE4T13` (AI), while individual syllabus pages print `BCSE4T11` / `BCSE4T12`.

---

## 2. Detailed Unit-by-Unit Tracker

### Operating System (`BCSE4T12` · Prof. Isha Gotmare `IG`)
- [x] **Unit 1 — Overview of OS (8 hrs):** Objectives & Functions, Evolution, Modern OS, Processes, Files, System Calls, Shells, Kernel Architectures (Monolithic, Micro, Layered), Kernel Mode — **DONE** (`os_part1..3.mp4`, notes `os-q1..q6`; *Pre-Bunty voice*)
- [x] **Unit 2 — Process Management (7 hrs):** Process States, PCB, Threads, Thread Management (**`os_unit2_p2.mp4` Evolved Fusion v2 60 fps LIVE `/reel/DhiP7h9Pjan/` & YT `MD8uXdDuffg`**, note `os-q9` **DONE**) · CPU Scheduling: Types & Comparison (`os_unit2_p1.mp4`, note `os-q7` **DONE**) — **VIDEOS COMPLETE**
- [~] **Unit 3 — Process Co-ordination (7 hrs):** Concurrency, Race Condition, Critical Section, Mutual Exclusion / Mutex (**`os_unit3_p1_fusion_v3.mp4` Fusion v3 60 fps LIVE `/reel/Dhm1KF2B2vR/` & YT `XNkj9_9As4w`**, note `os-q8` **DONE**), Semaphores, Monitors, Message Passing, Deadlock (Producer-Consumer, Detection, Avoidance, Prevention) *(Pending)*
- [ ] **Unit 4 — Memory Management (7 hrs):** Partitioning, Virtual Memory, Paging, Segmentation, Page Replacement Policies, Page Faults
- [ ] **Unit 5 — I/O Management (7 hrs):** I/O Devices, I/O Function, Design Issues, Buffering, Disk Scheduling Algorithms, Disk Cache, Producer-Consumer

### Artificial Intelligence (`BCSE4T13` · Prof. Shrutika Sonkusare `SS`)
- [x] **Unit 1 — Introduction to AI (8 hrs):** What is AI, 4 Views, History & Applications, Turing Test, Representation & Search, Production System, State Space — **DONE** (`ai_part1.mp4` **Bunty v4 3D**, note `ai-q3`)
- [x] **Unit 2 — Search Techniques (7 hrs):** Uninformed (BFS/DFS) & A\* (`ai_part2.mp4` **Bunty 3D**, note `ai-q2`) · Generate & Test, Hill-Climbing, Best-First Search, Problem Reduction (AO\*), Constraint Satisfaction (`ai_part3.mp4` **Bunty v4 3D**, **LIVE ON IG `/reel/Dhc7hVmBdx1/`**, note `ai-q4` **DONE**) — **VIDEOS COMPLETE**
- [ ] **Unit 3 — Knowledge Representation (7 hrs):** KR Issues, First-Order / Predicate Logic, Backward Chaining, Resolution, Semantic Nets, Frames, Scripts, Ontology
- [~] **Unit 4 — Uncertain Knowledge & Intelligent Agents (7 hrs):** Probability, Bayes' Rule, Bayesian Networks, Inference, Fuzzy Logic *(Pending)* · Intelligent Agents & Types / PEAS (**Note `ai-q1` DONE, Reel Pending**)
- [ ] **Unit 5 — Knowledge & Learning (7 hrs):** Learning in Problem Solving, Probabilistic Models, Expert Systems, Knowledge Engineering & Acquisition, Basic NLP

### Quantum Computing (`BMD4T14` · Prof. Manisha Mahule `MM`)
- [~] **Unit 1 — Basic Concepts (8 hrs):** Complex Numbers, Linear Algebra, Matrices & Operators, Postulates of QM, Qubits & Superposition (**`qc_part1.mp4` Bunty v4 3D LIVE ON IG `/reel/DhdIQDTJwti/` & YT Public `8VDv9tp6Yxg`**, note `qc-q1` DONE)
- [~] **Unit 2 — Quantum Gates & Circuits (7 hrs):** Universal Logic Gates, Single & Multi-Qubit Gates (`X, H, CNOT` — **`qc_part2.mp4` Evolved Fusion 60 fps LIVE `/reel/DhftT4my69x/` & YT `cP8VoTPgVbo`**), Entanglement & Bell States (**`qc_part3.mp4` Fusion Engine 60 fps LIVE `/reel/DhnbEGABgbT/` & YT `ehALQuSIrsY`**, note `qc-q3` DONE), Circuit Dev & Quantum Error Correction (**Pending**)
- [ ] **Unit 3 — Quantum Algorithms (8 hrs):** Quantum Parallelism, Deutsch & Deutsch–Jozsa, QFT, Grover's Search Algorithm
- [ ] **Unit 4 — Quantum Information Theory (8 hrs):** Data Compression, Shannon's & Schumacher's Noiseless Coding Theorems, Noisy Quantum Channels

### Technical Report Writing (`BAE4T02` · Dr. Bharati Sayankar `BS`)
- [ ] **Unit 1 (6 hrs):** Functional Grammar (Common errors, Voice, Narration, Simple/Compound/Complex, Idioms)
- [ ] **Unit 2 (7 hrs):** English for Competitive Exams (Prefix/Suffix, Technical Jargons, Synonyms/Antonyms, Verbal Analogies, One-word)
- [ ] **Unit 3 (6 hrs):** Professional Writing (Business letters, Email, MoM, Notices, Blog, Email Etiquettes, 1-page report)
- [ ] **Unit 4 (7 hrs):** Job Placement Techniques (Application letter, Resume, GD, Interviews, Telephonic etiquette)

### Economics & Entrepreneurship (`BHM4T02`)
- [ ] **Unit 1 (6 hrs):** Basic Economics, Demand & Supply, Elasticity, Production & Cost Analysis
- [ ] **Unit 2 (6 hrs):** Market Structures (Perfect, Monopoly, Monopolistic, Oligopoly), Pricing Strategies & Taxation
- [ ] **Unit 3 (6 hrs):** Entrepreneurship Concepts, Characteristics, Types, Functions, Women Entrepreneurship & Govt Support
- [ ] **Unit 4 (6 hrs):** Startup Funding (Angel, VC, PE), Ownership, Failures, Case Studies (Instagram, LinkedIn, Snapchat, WhatsApp)

### Universal Human Values (`BVE4T02` · `GK` / `IG`)
- [ ] **Unit 1 (7 hrs):** Intro to UHV, Human Aspirations, Five Dimensions (Individual, Family, Society, Nature, Existence)
- [ ] **Unit 2 (8 hrs):** Self ("I" & Body), Harmony, Family, Trust & Respect, Ethical Values
- [ ] **Unit 3 (8 hrs):** Society & Mutual Fulfillment, Universal Order, Coexistence with Nature, Holistic Economic/Tech Growth
- [ ] **Unit 4 (8 hrs):** Holistic Development & Professional Ethics, Ethical Dilemmas, CSR & Ethical Leadership

### Labs (`BCSE4P12`, `BCSE4P13`, `BVE4P02`)
- [ ] **OS Lab (`BCSE4P12`, Prof. Manali Thakre `MT`):** Min 10 practicals (CPU Scheduling, Sync, Policies)
- [ ] **AI Lab (`BCSE4P13`, Prof. Shrutika Sonkusare `SS`):** Min 10 practicals (State space, Search, KR)
- [ ] **Hardware & Networking Lab (`BVE4P02`, `KG`):** 12 experiments (Switch, Router, IP/Default Route, DHCP, DNS, Static/OSPF/RIP Routing, FTP/HTTP, VLAN/VTP, WLAN, Extended ACLs, NAT)

---

## 3. GNIT Nagpur — 4th Sem CSE Time Table (Session 2026-27 EVEN, Page 1)
| Day | 09:45–10:45 | 10:45–11:45 | 11:45–12:45 | 12:45–01:45 | 01:45–02:45 | 02:45–03:45 | 03:45–04:45 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **MON** | TRW (BS) | UHV (GK) | QC (MM) | Lunch | H & N LAB (KG) *(2 hrs)* | ← | EE |
| **TUE** | OS (IG) | OS LAB B1 / AI LAB B2 *(2 hrs)* | ← | Lunch | UHV (GK) | BE (JG) | AI (SS) |
| **WED** | TRW (BS) | OS LAB B2 / AI LAB B1 *(2 hrs)* | ← | Lunch | AI (SS) | UHV (GK) | EE |
| **THU** | OS (IG) | AI (SS) | QC (MM) | Lunch | H & N LAB (KG) *(2 hrs)* | ← | BE (JG) |
| **FRI** | TRW (BS) | BE (JG) | OS (IG) | Lunch | QC (MM) | SPORTS *(2 hrs)* | ← |
| **SAT** | QC (MM) | EE | OS (IG) | Lunch | BE (JG) | LIBRARY *(2 hrs)* | ← |

*(Note: PDF Page 4 also has an updated/alternate 4th-sem sheet where `UHV` is `IG`, Monday slot 2 is `AI (SS)`, and Tue slot 5 is `QC (MM)`.)*
