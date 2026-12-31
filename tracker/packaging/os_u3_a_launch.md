# OS-U3-A Launch Pack — Missing ₹200 Bank Bug (Race Condition & Mutex)

- **Master Video:** [`videos/os_unit3_p1_fusion_v3.mp4`](../../videos/os_unit3_p1_fusion_v3.mp4) (`1080×1920`, `60 fps`, `h264`, `58.38s`, `22.2 MB`, `-14.0 LUFS / -1.0 dBTP` Fusion v3 mix)
- **Cover / Poster:** [`assets/poster_os_u3_v3.jpg`](../../assets/poster_os_u3_v3.jpg) (WebP: `assets/poster_os_u3_v3.webp`)
- **Voice Script:** [`tracker/scripts/os_unit3_p1_bunty_script.txt`](../scripts/os_unit3_p1_bunty_script.txt) (Bunty v4 — ends with `"comment me likho MUTEX — main DM kar dunga"`)
- **Short Note Card:** [`assets/notes/os-q8.webp`](../../assets/notes/os-q8.webp) (`OS-Q8 · Race Condition, Critical Section & Mutex · 7M`)
- **Handle / Site:** `@bro.dev404` · `https://swajal-indorkar.github.io/brodev-site/notes.html`
- **Syllabus Link:** RTMNU B.Tech CSE IV Sem — Operating System (`BCSE4T12`), Unit 3 Part A (`OS-U3-A`)

> **Pre-DM Check:** `assets/notes/os-q8.webp` is ready on disk (matching the `₹1,000 − ₹200 − ₹200` lost-update trace). Confirm it is pushed & live inside `notes.html` before enabling auto-DM with the site link (or attach `os-q8.webp` directly in manual DM replies).

---

## 1. Instagram Reel Captions

### Variant A — Comment `"MUTEX"` → DM *(Best match to audio outro)*

```text
2 threads ek hi bank balance update karein… aur ₹200 chupchaap gayab?! 💸

Yeh glitch nahi — Operating Systems ka classic Race Condition bug hai.

Quick recap:
→ Race Condition: 2 threads read/write shared data at the same time
→ Critical Section: the exact code zone touching shared memory
→ Mutex Lock: binary lock — 1 thread inside, baaki bahar wait

Quick puzzle 👇
Balance = ₹1000. Core A ne ₹200 nikaale aur Core B ne bhi ₹200 nikaale (no Mutex, dono ne ₹1000 padha). Final saved balance kya hoga — ₹600 ya ₹800?

Free diagram notes + exam cheat lines chahiye?
Follow @bro.dev404 aur comment me likho "MUTEX" — DM me bhej dunga 📩

#OperatingSystem #Concurrency #MutexLock #RaceCondition #ComputerScience #BackendEngineering #CodingReels #CSStudents #GATECSE #BTechCSE #RTMNU #BroDev
```

**Ready-to-paste DM reply for `"MUTEX"`:**

```text
Yeh raha OS Unit 3 (OS-Q8 · Race Condition, Critical Section & Mutex) diagram note 👇
https://swajal-indorkar.github.io/brodev-site/notes.html (ya attach `os-q8.webp` directly!)

Exam 4-line recap:
1. Race Condition = simultaneous conflict on shared data
2. Critical Section = shared-memory code zone
3. Mutex = binary lock (1 thread/process at a time)
4. Puzzle answer: ₹800 (second write overwrites first — ₹200 lost!)

Save kar lo aur next deadlock reel ke liye follow rakho 🚀
```

### Variant B — Link-in-bio + Comment Puzzle *(Zero DM dependency — highest comment velocity)*

```text
Bank balance ₹1000… do ₹200 withdrawals… par account me bache ₹800?! 🤯

Yahi hai real-world Race Condition — aur Mutex Lock iska metal gate.

3 lines jo interviews aur OS exam dono me kaam aayengi:
• Race Condition: concurrent overwrite, silent lost update
• Critical Section: shared memory ko touch karne wala code block
• Mutex: binary lock — unlock hone tak doosra thread wait karta hai

Solve karke batao 👇
Final saved balance — ₹600 ya ₹800? Comment me answer drop karo!

Free visual short notes & PYQ blueprints → link in bio (@bro.dev404) 🔗

#OperatingSystem #RaceCondition #Mutex #Multithreading #SoftwareEngineering #SystemDesign #TechReels #CodingIndia #BTechCSE #GATECSE #RTMNU #BroDev
```

---

## 2. YouTube Shorts Packaging

### Title (`< 70` chars — broad non-RTMNU curiosity first)

- **Primary (62 chars):**
  `Bank Bug: Where Did ₹200 Go?! | Race Condition & Mutex #Shorts`
- **A/B Alternate 1 (64 chars):**
  `Why ₹200 Vanished From Your Bank App | OS Race Condition #Shorts`
- **A/B Alternate 2 (61 chars):**
  `2 Threads, 1 Bank Balance: ₹200 Missing! | Mutex Lock #Shorts`

### Description

```text
Two threads read the same ₹1000 bank balance and both withdraw ₹200 — so why does the database save ₹800 instead of ₹600?
That missing ₹200 is a classic Race Condition, fixed by putting a Mutex Lock around the Critical Section.

What you learn in 58 seconds:
• Race Condition — why concurrent read-modify-write silently loses updates
• Critical Section — the exact shared-memory zone that needs protection
• Mutex Lock — binary lock allowing only one thread/process inside at a time

Puzzle: Starting balance ₹1000, both Core A and Core B read ₹1000 and subtract ₹200 without a lock. Final balance: ₹600 ya ₹800? Drop your answer in the comments!

Free visual OS, AI & Quantum notes: https://swajal-indorkar.github.io/brodev-site/notes.html
Reels & PYQ Vault: https://swajal-indorkar.github.io/brodev-site/

Useful for B.Tech CSE, GATE CS, backend/system-design interviews & RTMNU Operating Systems (BCSE4T12 · Unit 3).

#Shorts #OperatingSystem #RaceCondition #MutexLock #Concurrency #Multithreading #ComputerScience #BackendEngineering #SystemDesign #GATECSE #BTechCSE #RTMNU
```

### Tags *(425 chars — under YouTube's 500-char limit)*

```text
race condition explained,mutex lock,critical section,operating system concurrency,bank balance bug,lost update problem,multithreading bug,thread synchronization,binary lock,mutex vs race condition,os unit 3,system design basics,backend interview questions,gate cs operating system,rtmnu bcse4t12,btech cse operating system,hinglish coding,computer science shorts,bro dev,bro.dev404,operating system shorts,concurrency control
```

---

## 3. Pinned Comment Puzzle *(IG & YT — post within 2 minutes of publish)*

**Pin immediately on both platforms:**

```text
Quick test before scrolling 👇
Balance = ₹1000. Core A ne ₹1000 padha (₹200 nikaala). Save hone se pehle Core B ne bhi ₹1000 padha (₹200 nikaala). No Mutex!
Final balance kya save hoga — ₹600 ya ₹800? 🤔
(Answer pinned replies me!)
```

**Reply after the first 5–10 comments (or after 3 hours) to boost thread depth:**

```text
Sahi answer: ₹800! ✅
Dono cores ne stale ₹1000 padha → dono ne ₹800 compute karke overwrite kar diya. ₹200 update chupchaap lost — isi bug ko Race Condition kehte hain. Mutex Lock lagate hi pehle Core A save karta (₹800), phir Core B padhta aur ₹600 save hota!
```

---

## 4. `7:30–8:30 PM IST` Release Checklist *(Strict 1 Reel + 1 Short / Day)*

### Cadence Guardrail
- **Max 1 Instagram Reel + 1 YouTube Short per day** — do NOT double-drop `QC-U2-B` or `AI-U4-A` on the same evening; let each upload complete its initial 24-hour discovery test cleanly.
- Keep `OS-U3-A` as today's single slot; stage `QC-U2-B` (Day +1) and `AI-U4-A` (Day +2) in separate evening windows.

### Pre-Flight (7:00–7:25 PM IST)
- [ ] Confirm file: `videos/os_unit3_p1_fusion_v3.mp4` (`1080×1920`, `60 fps`, `58.38s`, `-14.0 LUFS` — do **not** accidentally upload the older `os_unit3_p1.mp4`).
- [ ] Preview first 3 seconds on phone speaker with sound ON: Frame-0 bank-bug hook legible above IG/YT bottom UI safe zone.
- [ ] Set custom cover frame on IG to `assets/poster_os_u3_v3.jpg` (crop preview checked for both 9:16 Reels tab and 4:5/1:1 profile grid).
- [ ] Choose caption variant: **Variant A** when `"MUTEX"` DM reply (attaching `os-q8.webp` or linking synced `notes.html`) is live; otherwise **Variant B**.
- [ ] Check IG settings: *Share to Feed = ON*, *Captions/Subtitles = reviewed*, *Upload at highest quality = ON*.
- [ ] Check YT Shorts settings: *Title `< 70` chars*, *Not made for kids*, *Category = Education*, *Language = Hindi/English*, *Remixing allowed*, *Tags pasted*.

### Publish Window (7:30–8:30 PM IST)
- [ ] **7:30–7:45 PM IST:** Publish **Instagram Reel** (`@bro.dev404`).
- [ ] **Within 2 min:** Post and **pin** the `₹600 ya ₹800?` puzzle comment on IG.
- [ ] **7:45–8:00 PM IST:** Publish **YouTube Short** with `Bank Bug: Where Did ₹200 Go?! | Race Condition & Mutex #Shorts`.
- [ ] **Within 2 min:** Post and **pin** the `₹600 ya ₹800?` puzzle comment on YT.
- [ ] **8:00–8:30 PM IST:** Reply quickly to early comments (`"MUTEX"` DMs + puzzle guesses — short, human replies boost early comment threads). Do not post a Story link spam blast; 1 clean Story reshare with a poll sticker (`₹600` vs `₹800`) is enough.

### Telemetry Review Gates (vs. Live Dec 31 Benchmarks)
- **Win benchmark:** `QC-U1-A` (`57s`, `622` YT views, `29` IG likes, `2` comments) & `QC-U2-A` (`42` IG likes, `58.67%` YT retention).
- **Avoid repeating:** `OS-U2-P2` (`67s`, 3 topics, `3` IG likes, `0` comments) & `AI-U2-P3` (`69s`, 5 topics, `25%` retention).
- [ ] **T + 24h:** Log YT views, avg % viewed (target **`>= 55%`**), `SHORTS` + `YT_SEARCH` broad discovery %, IG likes, saves, shares, comments (target **`>= 5`** puzzle/`MUTEX` comments).
- [ ] **T + 48h:** Update `tracker/content_tracker.csv` row `OS-U3-A` with live IG/YT URLs and lock the winning title/CTA pattern for `QC-U2-B` & `AI-U4-A`.
