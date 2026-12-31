# bro.dev — Content Hub, Official Syllabus & Timetable Tracker

Is folder me **poora official RTMNU IV Sem (NEP) Syllabus + GNIT Time Table** (Google Drive se synced) aur saara production tracking organized hai — bina main website paths (`../videos/`, `../assets/`) ko tode.

## Files & Folders
- **`index.html`** — Interactive **4-in-1 Command Center**:
  - **IG Grid:** 3-column Instagram Reels grid (`11` Done + pending syllabus cards with `NOTE READY` previews).
  - **Sheets View:** Google Sheets-style table (all **39** syllabus units/topics, dropdowns, `IG Posted` checkboxes, editable Remarks, `+ Add Row`, `localStorage` auto-save, **`Export Updated CSV`**).
  - **Notes (16):** Saare 16 visual cheat-sheet WebP notes.
  - **Timetable:** GNIT Nagpur 4th Sem CSE Weekly Time Table (`2026-27 Even`, both Page 1 & Page 4 toggleable!).
- **[syllabus_roadmap.md](syllabus_roadmap.md)** — Complete unit-by-unit official syllabus checklist + weekly timetable + doc discrepancies.
- **[content_tracker.csv](content_tracker.csv)** — Single source of truth, Google Sheets / Excel importable master sheet (**39 rows**).
- **`sync_tracker.mjs`** — Zero-dependency Node ESM script that validates `content_tracker.csv` (columns, row count, safe paths, note refs) and syncs `DEFAULT_ITEMS` inside `index.html` (`--check` fails with exit `1` on drift).
- **`scripts/`** — Copy-paste ElevenLabs scripts (`ai_unit1_p1_bunty_script.txt`, `ai_unit2_p3_bunty_script.txt`, `qc_unit1_p1_bunty_script.txt`, `qc_unit2_p1_bunty_script.txt`, `os_unit2_p2_bunty_script.txt`, `os_unit3_p1_bunty_script.txt`).
- **`audio/`** — Saved Bunty raw MP3 backups (`ai_unit1_p1_bunty_v4.mp3`, `ai_unit2_p3_bunty_v4.mp3`, `qc_unit1_p1_bunty_v4.mp3`, `qc_unit2_p1_bunty_v4.mp3`, `os_unit2_p2_bunty_v4.mp3`, `os_unit3_p1_bunty_v4.mp3`).
- **`renderer/`** — Reusable 3D/Fusion reel pipelines (`render_ai_p1.html`, `render_frames.mjs`, `make_audio.py`, `render_ai_p3.html`, `render_frames_p3.mjs`, `make_audio_p3.py`, `render_qc_p1.html`, `render_frames_qc1.mjs`, `make_audio_qc1.py`, `render_qc_p2.html`, `render_frames_qc2.mjs`, `make_audio_qc2.py`, `render_os_p2.html`, `render_frames_os2.mjs`, `make_audio_os2.py`, `render_os_u3_p1.html`, `render_frames_os_u3_p1.mjs`, `make_audio_os_u3_p1.py`, `render_os_u3_v3.html`, `render_frames_os_u3_v3.mjs`, `make_audio_os_u3_v3.py`).
- **[assets-map.md](assets-map.md)** — Links to root `../videos/`, `../assets/`, `../voices/`.

## Official Syllabus & IG Progress Snapshot (`39` tracked items)
- **Live on Instagram (`10` verified via `@bro.dev404`):**
  - `QC-U2-B` (`DhnbEGABgbT`, Fusion Engine 60 fps · YT Public `ehALQuSIrsY` · Note `qc-q3`) · `OS-U3-A` (`Dhm1KF2B2vR`, Fusion v3 60 fps · YT Public `XNkj9_9As4w` · Note `os-q8`) · `OS-U2-P2` (`DhiP7h9Pjan`, Evolved Fusion v2 60 fps · YT Public `MD8uXdDuffg` · Note `os-q9`) · `QC-U2-A` (`DhftT4my69x`, Evolved Fusion 60 fps · YT Public `cP8VoTPgVbo`) · `QC-U1-A` (`DhdIQDTJwti`, Bunty v4 3D · YT Public `8VDv9tp6Yxg`) · `AI-U2-P3` (`Dhc7hVmBdx1`, Bunty 3D · Note `ai-q4`) · `AI-U1-P1` (`DhcwLO_SOBr`, Bunty 3D) · `AI-U2-P2` (`DhcK3KDy8LJ`, BFS/DFS/A\*) · `OS-U2-P1` (`DhaeCKDtdP7`, CPU Scheduling) · `OS-U1-P1` (`DhZ-tO0SWSJ`, What is an OS?)
- **Video Ready, NOT Posted to IG Yet (`2`):** `OS-U1-P2` (`os_part2.mp4`, live on YT) · `OS-U1-P3` (`os_part3.mp4`)
- **Note Ready, Reel Pending (`1`):** `AI-U4-A` (`ai-q1` PEAS)
- **Not Started (`26`):** Remaining OS (`U3-B`, `U4–U5`), AI (`U3`, `U4-B`, `U5`), QC (`U1-B`, `U2-C`, `U3–U4`), TRW (`4`), EE (`4`), UHV (`4`), `OE-II`, `3` Labs (OS, AI, H&N)
