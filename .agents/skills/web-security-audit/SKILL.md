---
name: web-security-audit
description: >-
  Runs a comprehensive static-site security audit on HTML, CSS, JavaScript,
  deployment configs (vercel.json / GitHub Pages), and local helper scripts.
  Use when scanning the website for vulnerabilities, DOM XSS, missing CSP or
  HTTP security headers, CSV formula injection, leaked secrets/local paths,
  reverse tabnabbing, or unsafe localStorage parsing.
---

# Static Web Security Audit Skill

Perform a repeatable, read-only security audit before and after modifying this static site (`index.html`, `app.js`, `styles.css`, `tracker/`, `voices/`, `styles/`, `style-lab/`, `vercel.json`).

## Workflow

1. Run the bundled scanner from the repository root:
   ```bash
   python3 .agents/skills/web-security-audit/scripts/scan_site.py
   ```
2. Review every finding grouped by severity (`HIGH`, `MEDIUM`, `LOW`, `INFO`):
   - **CSP & HTTP headers:** Ensure `vercel.json` sets `Content-Security-Policy` (including `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security`. Also mirror safe CSP directives + `referrer` meta tag in HTML for GitHub Pages (which ignores `vercel.json`).
   - **DOM XSS & escaping:** Confirm every dynamic value passed to `innerHTML` uses `escapeHtml()` / `esc()`, and URLs assigned to `src`/`href` pass a strict relative/https `safeUrl()` validator. Avoid inline `onclick` handlers.
   - **CSV formula injection (CWE-1236):** Confirm any CSV export (`exportCSV`) prefixes values starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with a single quote `'`.
   - **Reverse tabnabbing:** Confirm every `target="_blank"` link includes `rel="noopener noreferrer"`.
   - **Untrusted `localStorage`:** Validate parsed JSON shapes (`Array.isArray`, field types, URL allowlist) and filter persisted IDs against canonical data so corrupted storage never crashes or spoofs UI.
   - **Secrets & path hygiene:** Ensure zero API keys, tokens, private keys, or hardcoded local paths (`/home/...`, internal scratch paths) are committed.
3. Apply minimal fixes, then re-run `scan_site.py` and confirm zero `HIGH`/`MEDIUM` findings remain.
4. Load the page in headless Chrome (CDP) and verify zero console errors and zero CSP violation messages.
