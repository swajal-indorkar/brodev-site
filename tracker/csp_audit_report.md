# `bro.dev` — CSP, Security & Wave 2 Hardening Audit Report

**Scope:** Read-only security audit of `vercel.json`, `.github/workflows/audit.yml`, `.agents/skills/web-security-audit/scripts/scan_site.py`, `tracker/index.html`, `voices/`, `styles/`, `style-lab/`, and baseline `tracker/verify_reel.sh` media verification.
**Status:** Report only — **no existing files modified** (`vercel.json` and `tracker/index.html` untouched pending Wave 2 ownership sync with M5).

---

## 1. Executive Summary

- **Public pages are already strict-CSP clean:** `index.html`, `subjects.html`, `notes.html`, `pyqs.html`, and `reels.html` enforce `script-src 'self'; style-src 'self'` in both `vercel.json` (lines 4–18) and HTML `<meta http-equiv="Content-Security-Policy">` tags, with zero inline JS handlers and zero executable inline scripts (`index.html:31-41` is a JSON-LD data block).
- **Why `'unsafe-inline'` still exists:** `vercel.json` lines 19–27 carve out `/(tracker|voices|styles|style-lab)(.*)` with `'unsafe-inline'` in both `script-src` and `style-src` solely because those internal pages contain inline `<style>` blocks, inline `<script>` blocks, and inline `style="..."` HTML attributes.
- **Good news:** **Zero** inline `on*=` event handlers exist across `tracker/index.html`, `voices/index.html`, `styles/*.html`, and `style-lab/*.html`. All JS event wiring already uses `addEventListener`. `tracker/index.html` also already implements `esc()` (line 554), `safeRelUrl()` (lines 502–507), and CWE-1236 `csvSafe()` neutralization (lines 826–830).
- **Static scanner baseline (`scan_site.py`):** `HIGH=0 MEDIUM=0 LOW=11 INFO=5` (exit `0`). JSON validation (`vercel.json`, `site.webmanifest`) and `node --check` (`data.js`, `app.js`, `sw.js`) all pass.

---

## 2. Config & CI Pipeline Review

### `vercel.json` (47 lines)
| Lines | Observation | Severity | Wave 2 Action |
| :--- | :--- | :--- | :--- |
| 7–10 | Global CSP sets `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` | OK | Add `worker-src 'self'` to match `index.html` meta CSP and `sw.js`. |
| 11–16 | Sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security` (2y + preload), `Cross-Origin-Opener-Policy: same-origin` | OK | Keep as-is. |
| 19–27 | Override route `/(tracker\|voices\|styles\|style-lab)(.*)` re-enables `script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'` and drops `manifest-src 'self'` | MEDIUM (tracked debt) | Delete lines 19–27 in Wave 2 after externalizing inline blocks/attrs below. |
| *(missing)* | No `.vercelignore` file exists, so local build/render HTML (`tracker/renderer/*.html` — 7 files, `style-lab/render_10_styles.html`, `tracker/cad/`) is eligible to be deployed publicly | LOW | Add `.vercelignore` excluding `tracker/renderer/`, `tracker/cad/`, `tracker/audio/`, `style-lab/render_10_styles.*`. |

### `.github/workflows/audit.yml` (35 lines)
- Runs on `push`/`pull_request` to `main` with `permissions: contents: read`.
- **Covered:** JSON parse (`vercel.json`, `site.webmanifest`), `node --check` on `data.js`, `app.js`, `sw.js`, and `scan_site.py`.
- **Gaps:**
  1. Does not check syntax of external JS created in Wave 2 (`tracker/*.js`, `voices/*.js`, `style-lab/*.js`).
  2. `scan_site.py` only inspects 9 files in `HTML_PAGES` (omits `styles/style-01..10.html`, `style-lab/render_10_styles.html`, and `tracker/renderer/*.html`).
  3. `scan_site.py` only flags `on(?:click|change|input|load|error|submit)=` and does not detect inline `<style>` tags, inline `<script>` tags, or `style="..."` attributes — so removing `'unsafe-inline'` without adding a regression check could silently break internal pages.
  4. `scan_site.py` checks `moov` inside only the first 65,536 bytes; for `os_unit3_p1_fusion_v3.mp4` (`moov@32`, `mdat@97600`) the string `b"moov"` happens to appear inside those first 64 KB, whereas box-walking in `tracker/verify_reel.sh` verifies full ISO BMFF ordering accurately.
  5. Note on `audit.yml` release QA: Wave 2 may add an optional non-blocking or PR-changed-files job invoking `tracker/verify_reel.sh` when `*.mp4` files change (requires `ffmpeg` on runner).

---

## 3. Current `scan_site.py` & `audit.yml` Local Results

Commands executed read-only on `2026-12-31`:
- `python3 -c "import json; [json.load(open(f, encoding='utf-8')) for f in ['vercel.json', 'site.webmanifest']]"` → **`JSON OK`**
- `node --check data.js && node --check app.js && node --check sw.js` → **`NODE SYNTAX OK`**
- `python3 .agents/skills/web-security-audit/scripts/scan_site.py` → **`EXIT=0` (`HIGH=0 MEDIUM=0 LOW=11 INFO=5`)**

Exact findings:
| Severity | Category | Location | Message |
| :--- | :--- | :--- | :--- |
| LOW | PathLeak | `tracker/cad/os_cpu_mutex/build_v3_plates.py:14-16` | Hardcoded local path `/home/swajal` (3 hits) |
| LOW | PathLeak | `tracker/renderer/render_os_p2.html:6-13` | Hardcoded local path `/home/swajal` (8 hits) |
| INFO | Perf | `assets/logo.jpg` | Large JPEG asset (474 KB) |
| INFO | Perf | `assets/poster_os_u2_p2.jpg` | Large JPEG asset (536 KB) |
| INFO | Perf | `assets/poster_qc2.jpg` | Large JPEG asset (562 KB) |
| INFO | Perf | `videos/os_unit2_p2.mp4` | Large MP4 (40.8 MB) |
| INFO | Perf | `videos/qc_part2.mp4` | Large MP4 (45.1 MB) |

---

## 4. Inline `<style>` / `<script>` / `style="..."` / `on*=` Inventory

| File | Total Lines | Meta CSP | `<style>` Block | Inline `<script>` | `style="..."` Attrs | `on*=` Handlers |
| :--- | ---: | :--- | :--- | :--- | ---: | ---: |
| `tracker/index.html` | 875 | Yes (L6, `'unsafe-inline'`) | L12–L333 (**322 lines**) | L400–L873 (**474 lines**) | **16** | **0** |
| `voices/index.html` | 189 (+EOF)* | Yes (L6, `'unsafe-inline'`) | L12–L33 (**22 lines**) | L185–L188 (**4 lines**) | **0** | **0** |
| `styles/index.html` | 155 (+EOF)* | Yes (L6, `'unsafe-inline'`) | L12–L28 (**17 lines**) | None | **30** | **0** |
| `styles/style-01-swiss-minimal.html` .. `style-10-matcha-focus.html` (10 files) | 267 (+EOF)* each | **No** (also no `noindex`) | L7–L150 (**144 lines**) each | None | **1** each (L252) | **0** each |
| `style-lab/index.html` | 74 | Yes (L6, `'unsafe-inline'`) | L12–L28 (**17 lines**) | L42–L72 (**31 lines**) | **0** | **0** |
| `style-lab/render_10_styles.html` | 644 | **No** (headless renderer) | L5–L17 (**13 lines**) | L21–L642 (**622 lines**) | **0** | **0** |

*\*Files lack a trailing newline (`wc -l` reports 1 less than newline-split count: 189/190, 155/156, 267/268).*

### Exact Line Details

#### A. `tracker/index.html`
- **Meta CSP (L6):** currently allows `script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'` and omits `manifest-src 'self'`.
- **Inline `<style>`:** lines `12–333` (322 lines) → extract to `tracker/tracker.css`.
- **Inline `<script>`:** lines `400–873` (474 lines) → extract to `tracker/tracker.js`.
- **Inline `style="..."` attributes inside JS template literals (16 total — all must become CSS classes for strict `style-src 'self'`):**
  - `L625`: `<p style="color:var(--muted);padding:32px;text-align:center;">` → `.empty-msg`
  - `L639`: `<div style="display:flex;gap:4px;flex-wrap:wrap;">` → `.ig-badges-left`
  - `L640`: `<div style="display:flex;gap:4px;">` → `.ig-badges-right`
  - `L651`: `<div class="ig-shade" style="background:none;">` → `.ig-shade-clear`
  - `L672`: `<td style="font-family:var(--mono);font-size:11px;font-weight:700;white-space:nowrap;">` → `.cell-id`
  - `L674`: `<td style="white-space:nowrap;color:var(--muted);font-family:var(--mono);font-size:11px;">` → `.cell-unit`
  - `L676`: `<td style="font-family:var(--mono);font-size:11px;text-align:center;">` → `.cell-hrs`
  - `L677`: `<td style="font-family:var(--mono);font-size:11px;white-space:nowrap;">` → `.cell-marks`
  - `L681`: `<td style="text-align:center;">` → `.cell-center`
  - `L682`: `<span style="color:var(--dim);font-family:var(--mono);font-size:11px;">` → `.cell-dash`
  - `L684`: `<td style="text-align:center;">` → `.cell-center`
  - `L688`: `<td colspan="14" style="text-align:center;color:var(--muted);padding:24px;">` → `.empty-row`
  - `L795`: `<div style="aspect-ratio:9/16;border-radius:14px;border:1px dashed var(--line-hi);display:grid;place-items:center;color:var(--muted);font-family:var(--mono);font-size:12px;">` → `.modal-pending`
  - `L803`: `<span class="kv-v" style="max-width:260px;font-weight:500;color:var(--muted);">` → `.kv-remarks`
  - `L804`: `<img class="full-note" ... style="margin-top:6px;" />` → `.mt-6`
  - `L814`: `<p style="font-family:var(--mono);font-size:12px;color:var(--muted);margin-top:10px;">` → `.note-meta`
- **CSSOM check (L604):** `document.getElementById('progFill').style.width = `${pct}%`;` — **allowed** under strict `style-src 'self'` in CSP Level 3 (only `<style>`, `style="..."`, and `setAttribute('style', ...)` are blocked). No change required, though `<progress>` or `data-pct` is also an option if desired.
- **Safety positives verified:** zero `on*=` attributes, zero `eval`/`new Function`/`document.write`/`outerHTML`/`insertAdjacentHTML`, `esc()` used on interpolated values, `safeRelUrl()` constrains media URLs to `../(videos|assets)/...` with `/../` blocked, `csvSafe()` guards formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`), `target="_blank"` links (L340, L342) include `rel="noopener noreferrer"`.

#### B. `voices/index.html`
- **Inline `<style>`:** lines `12–33` (22 lines) → extract to `voices/voices.css`.
- **Inline `<script>`:** lines `185–188` (4 lines — single-audio-at-a-time pause listener) → extract to `voices/voices.js`.
- **Inline `style="..."` / `on*=`:** `0` / `0`.

#### C. `styles/index.html`
- **Inline `<style>`:** lines `12–28` (17 lines) → extract to `styles/gallery.css`.
- **Inline `<script>`:** none.
- **Inline `style="..."` (30 total — 3 per card × 10 cards):**
  - Lines `36–38`, `48–50`, `60–62`, `72–74`, `84–86`, `96–98`, `108–110`, `120–122`, `132–134`, `144–146` (`.g-swatch`, `.g-bar`, `.g-chip` per-theme colors) → replace with `.sw-01`..`.sw-10` classes in `styles/gallery.css`.

#### D. `styles/style-01-swiss-minimal.html` .. `styles/style-10-matcha-focus.html` (10 files)
- **Each file:** identical layout — `<style>` at lines `7–150` (144 lines), 1 `style="..."` attribute at line `252` (`.phone-preview` background `#1A1D24` for 01/03/05/07/08/10, `#131720` for 02/04/06/09), `0` `<script>` tags, `0` `on*=` handlers, `0` external URLs.
- **Missing security/SEO tags:** none have `<meta http-equiv="Content-Security-Policy">`, `<meta name="referrer">`, or `<meta name="robots" content="noindex, nofollow">`.
- **Migration:** extract each theme's lines `7–150` + L252 `.phone-preview` background into `styles/themes/style-XX.css` (or one shared base CSS + 10 small theme token files) and add strict `<meta http-equiv="Content-Security-Policy">`, `referrer`, and `noindex` tags.

#### E. `style-lab/index.html`
- **Inline `<style>`:** lines `12–28` (17 lines) → extract to `style-lab/lab.css`.
- **Inline `<script>`:** lines `42–72` (31 lines) → extract to `style-lab/lab.js`.
- **Inline `style="..."` / `on*=`:** `0` / `0`.

#### F. `style-lab/render_10_styles.html` (plus `tracker/renderer/*.html`)
- `style-lab/render_10_styles.html` is a local headless Chromium canvas renderer invoked by `style-lab/render_10_styles.mjs` (uses `--allow-file-access-from-files` on `file://`).
- Contains `<style>` lines `5–17` (13 lines) and `<script>` lines `21–642` (622 lines).
- Similarly, `tracker/renderer/` holds 7 local HTML frame renderers (`render_ai_p1.html`, `render_ai_p3.html`, `render_os_p2.html`, `render_os_u3_p1.html`, `render_os_u3_v3.html`, `render_qc_p1.html`, `render_qc_p2.html`).
- **Recommended handling:** exclude both `style-lab/render_10_styles.*` and `tracker/renderer/` from production hosting via `.vercelignore` instead of carrying `'unsafe-inline'` for them. (If GitHub Pages continues serving the entire repo, document them as local-only tools and add `noindex`.)

---

## 5. Wave 2 Actionable Patch Plan (Ordered)

1. **Externalize `tracker/index.html` (coordinate with M5):**
   - Create `tracker/tracker.css` (move L12–333 + add the 15 utility classes replacing the 16 `style="..."` hits).
   - Create `tracker/tracker.js` (move L400–873, swap the 16 inline `style="..."` attributes for those classes).
   - Replace L12–333 with `<link rel="stylesheet" href="tracker.css" />` and L400–873 with `<script src="tracker.js" defer></script>`.
   - Tighten L6 `<meta http-equiv="Content-Security-Policy">` to match global strict CSP (`script-src 'self'; style-src 'self'`).
2. **Externalize `voices/index.html`:** move L12–33 → `voices/voices.css`, L185–188 → `voices/voices.js`, tighten meta CSP L6.
3. **Externalize `styles/index.html`:** move L12–28 + 30 swatch inline styles → `styles/gallery.css` (`.sw-01`..`.sw-10`), tighten meta CSP L6.
4. **Externalize `styles/style-01..10.html`:** move L7–150 + L252 background → `styles/themes/style-XX.css` (or shared base + token overrides); add strict meta CSP, `referrer`, and `robots: noindex, nofollow`.
5. **Externalize `style-lab/index.html`:** move L12–28 → `style-lab/lab.css`, L42–72 → `style-lab/lab.js`, tighten meta CSP L6.
6. **Exclude local renderers from Vercel deploys:** create `.vercelignore` containing `tracker/renderer/`, `tracker/cad/`, `tracker/audio/`, `tracker/scripts/`, `style-lab/render_10_styles.html`, `style-lab/render_10_styles.mjs`.
7. **Remove the `'unsafe-inline'` override block from `vercel.json`:**
   ```diff
          {
            "key": "Content-Security-Policy",
   -        "value": "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests"
   +        "value": "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests"
          },
   ...
   -    {
   -      "source": "/(tracker|voices|styles|style-lab)(.*)",
   -      "headers": [
   -        {
   -          "key": "Content-Security-Policy",
   -          "value": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests"
   -        }
   -      ]
   -    },
   ```
8. **Clean up local path leaks & expand CI checks:**
   - Replace hardcoded `/home/swajal` paths in `tracker/cad/os_cpu_mutex/build_v3_plates.py:14-16` and `tracker/renderer/render_os_p2.html:6-13` with relative paths or `os.environ`/`pathlib`.
   - Extend `.github/workflows/audit.yml` `node --check` to include `tracker/tracker.js`, `voices/voices.js`, `style-lab/lab.js`, and extend `scan_site.py` to cover `styles/style-*.html` and forbid `<style>`, executable inline `<script>`, and `style="..."` attrs across deployed pages.
9. **Browser verification:** load `/tracker/`, `/voices/`, `/styles/`, `/styles/style-01-swiss-minimal.html`, and `/style-lab/` in headless Chrome (CDP) and confirm zero console errors and zero CSP violation reports (`securitypolicyviolation` events).

---

## 6. Release Media Verification (`tracker/verify_reel.sh`)

All 3 videos checked with `bash tracker/verify_reel.sh` (`bash -n` passed, exit `0` for all 3):

| Metric | `os_unit3_p1_fusion_v3.mp4` + `poster_os_u3_v3.webp` | `os_unit2_p2.mp4` | `qc_part2.mp4` |
| :--- | :--- | :--- | :--- |
| Resolution | `1080x1920` (PASS) | `1080x1920` (PASS) | `1080x1920` (PASS) |
| FPS | `60.00` (avg `60.00`) (PASS) | `60.00` (avg `60.00`) (PASS) | `60.00` (avg `60.00`) (PASS) |
| Codec / PixFmt | `h264` / `yuv420p` (PASS) | `h264` / `yuv420p` (PASS) | `h264` / `yuv420p` (PASS) |
| Color | `tv` / `bt709` (PASS) | `tv` / `bt709` (PASS) | `tv` / `bt709` (PASS) |
| Faststart | `moov@32 < mdat@97600` (PASS) | `moov@32 < mdat@111008` (PASS) | `moov@32 < mdat@117224` (PASS) |
| Duration | `58.38s` (**PASS**) | `66.68s` (**WARN**, >65s target) | `70.85s` (**WARN**, >65s target) |
| File Size | `22.19 MB` / `21.16 MiB` (PASS) | `42.82 MB` / `40.83 MiB` (PASS) | `47.28 MB` / `45.09 MiB` (PASS) |
| Loudness / TP | `-14.0 LUFS` / `-1.2 dBTP` (PASS) | `-14.0 LUFS` / `-0.9 dBTP` (PASS) | `-14.0 LUFS` / `-1.0 dBTP` (PASS) |
| Poster (`.webp`) | `86.4 KB` / `88494 B` (PASS) | *(not passed)* | *(not passed)* |
| Overall | **PASS=12 WARN=0 FAIL=0** | **PASS=10 WARN=1 FAIL=0** | **PASS=10 WARN=1 FAIL=0** |
