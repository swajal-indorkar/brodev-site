#!/usr/bin/env python3
"""Static security, hygiene, performance, SEO, and link scanner for brodev-site."""
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(os.getcwd())

PUBLIC_PAGES = {
    "index.html",
    "subjects.html",
    "notes.html",
    "pyqs.html",
    "reels.html",
}

HTML_PAGES = [
    "index.html",
    "subjects.html",
    "notes.html",
    "pyqs.html",
    "reels.html",
    "tracker/index.html",
    "voices/index.html",
    "styles/index.html",
    "style-lab/index.html",
]

SECRET_PATTERNS = [
    ("AWS Access Key", r"AKIA[0-9A-Z]{16}"),
    ("Google API Key", r"AIza[0-9A-Za-z\-_]{35}"),
    ("GitHub Token", r"(?:ghp_[0-9A-Za-z]{36}|github_pat_[0-9A-Za-z_]{20,})"),
    ("OpenAI/API Secret Key", r"\bsk-[0-9A-Za-z]{20,}\b"),
    ("Slack Token", r"xox[baprs]-[0-9A-Za-z\-]{10,}"),
    ("Private Key Block", r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    ("Hardcoded Credential", r"(?i)\b(?:password|api[_-]?key|secret|bearer)\s*[:=]\s*['\"][^'\"]{8,}['\"]"),
]

RISKY_DOM_PATTERNS = [
    ("eval()", r"\beval\s*\("),
    ("new Function()", r"\bnew\s+Function\s*\("),
    ("document.write()", r"\bdocument\.write\s*\("),
    ("outerHTML assignment", r"\.outerHTML\s*="),
    ("insertAdjacentHTML", r"\binsertAdjacentHTML\s*\("),
]

TEXT_EXTS = {".html", ".js", ".mjs", ".css", ".py", ".json", ".md", ".csv", ".txt"}
SKIP_DIRS = {".git", "node_modules", ".agents"}

findings = []


def add(sev, cat, msg, loc=""):
    findings.append((sev, cat, loc, msg))


def scan_secrets_and_paths():
    for path in ROOT.rglob("*"):
        if not path.is_file() or any(part in SKIP_DIRS for part in path.parts):
            continue
        if path.suffix.lower() not in TEXT_EXTS:
            continue
        if path.name.startswith("OFL-"):
            continue
        rel = path.relative_to(ROOT).as_posix()
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for label, pat in SECRET_PATTERNS:
            for m in re.finditer(pat, text):
                line = text.count("\n", 0, m.start()) + 1
                add("HIGH", "Secret", f"Possible {label}", f"{rel}:{line}")
        for m in re.finditer(r"(?:/home/[a-zA-Z0-9._-]+|brain/[0-9a-f-]{36})", text):
            line = text.count("\n", 0, m.start()) + 1
            add("LOW", "PathLeak", f"Hardcoded local path '{m.group(0)}'", f"{rel}:{line}")


def scan_headers():
    vp = ROOT / "vercel.json"
    if not vp.exists():
        add("MEDIUM", "Headers", "vercel.json missing", "vercel.json")
        return
    try:
        cfg = json.loads(vp.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        add("HIGH", "Headers", f"Invalid JSON in vercel.json: {exc}", "vercel.json")
        return
    hdr_keys = set()
    for block in cfg.get("headers", []):
        if block.get("source") in ("/(.*)", "/(.*)?", "/**"):
            for h in block.get("headers", []):
                hdr_keys.add(h.get("key", "").lower())
    required = [
        "content-security-policy",
        "x-content-type-options",
        "x-frame-options",
        "referrer-policy",
        "permissions-policy",
        "strict-transport-security",
    ]
    for r in required:
        if r not in hdr_keys:
            add("MEDIUM", "Headers", f"Missing global HTTP header: {r}", "vercel.json")


def scan_html_and_js():
    for rel in HTML_PAGES:
        p = ROOT / rel
        if not p.exists():
            add("MEDIUM", "Structure", "Expected HTML page missing", rel)
            continue
        text = p.read_text(encoding="utf-8", errors="ignore")
        lower = text.lower()

        if "content-security-policy" not in lower:
            add("MEDIUM", "CSP", "Missing <meta http-equiv='Content-Security-Policy'>", rel)
        if 'name="referrer"' not in lower and "name='referrer'" not in lower:
            add("LOW", "Privacy", "Missing <meta name='referrer'>", rel)
        if 'name="description"' not in lower and "name='description'" not in lower:
            add("LOW", "SEO", "Missing <meta name='description'>", rel)
        if 'rel="icon"' not in lower and "rel='icon'" not in lower:
            add("LOW", "UX", "Missing favicon link", rel)

        if rel in PUBLIC_PAGES:
            for tag in ("og:title", "og:description", "og:image", "twitter:card", 'rel="canonical"'):
                if tag not in lower:
                    add("LOW", "SEO", f"Missing SEO tag: {tag}", rel)
            if rel == "index.html" and "application/ld+json" not in lower:
                add("LOW", "SEO", "Missing JSON-LD structured data", rel)
            if rel != "reels.html" and "skip-link" not in lower and "skip to" not in lower:
                add("LOW", "A11y", "Missing skip-to-content link", rel)
        else:
            if "noindex" not in lower:
                add("LOW", "SEO", "Internal helper page lacks noindex robots meta", rel)

        for m in re.finditer(r"<a\b[^>]*target=[\"']_blank[\"'][^>]*>", text, re.I):
            tag = m.group(0)
            if not re.search(r"rel=[\"'][^\"']*noopener[^\"']*[\"']", tag, re.I):
                line = text.count("\n", 0, m.start()) + 1
                add("MEDIUM", "Tabnabbing", "target='_blank' without rel='noopener noreferrer'", f"{rel}:{line}")

        for m in re.finditer(r"\bon(?:click|change|input|load|error|submit)\s*=", text, re.I):
            line = text.count("\n", 0, m.start()) + 1
            add("LOW", "CSP", f"Inline event handler '{m.group(0).strip()}'", f"{rel}:{line}")

        for label, pat in RISKY_DOM_PATTERNS:
            for m in re.finditer(pat, text):
                line = text.count("\n", 0, m.start()) + 1
                add("HIGH", "DOM-XSS", f"Risky sink: {label}", f"{rel}:{line}")

        # Check static local asset references
        base = p.parent
        for m in re.finditer(r'(?:src|href)=["\']([^"\'#]+)["\']', text):
            ref = m.group(1).strip()
            if not ref or ref.startswith(("http://", "https://", "mailto:", "data:")) or "${" in ref:
                continue
            clean = ref.split("?")[0]
            if clean.startswith("/"):
                continue
            target = (base / clean).resolve()
            if not target.exists():
                line = text.count("\n", 0, m.start()) + 1
                add("HIGH", "BrokenLink", f"Missing target '{ref}'", f"{rel}:{line}")

    # Check app.js sinks & CSV export in tracker
    app_p = ROOT / "app.js"
    if app_p.exists():
        app = app_p.read_text(encoding="utf-8", errors="ignore")
        for label, pat in RISKY_DOM_PATTERNS:
            for m in re.finditer(pat, app):
                line = app.count("\n", 0, m.start()) + 1
                add("HIGH", "DOM-XSS", f"Risky sink: {label}", f"app.js:{line}")
        for m in re.finditer(r"[\"']((?:videos|assets)/[^\"']+)[\"']", app):
            ref = m.group(1).split("?")[0]
            if not (ROOT / ref).exists():
                line = app.count("\n", 0, m.start()) + 1
                add("HIGH", "BrokenLink", f"Missing asset '{ref}'", f"app.js:{line}")

    tr_p = ROOT / "tracker/index.html"
    if tr_p.exists():
        tr = tr_p.read_text(encoding="utf-8", errors="ignore")
        if "function exportCSV" in tr and "^[=+\\-@\\t\\r]" not in tr and "csvSafe" not in tr:
            add("MEDIUM", "CSV-Injection", "exportCSV() does not neutralize formula prefixes (=,+,-,@)", "tracker/index.html")


def scan_media_and_perf():
    for img in sorted((ROOT / "assets").glob("*.jpg")):
        kb = img.stat().st_size // 1024
        if kb > 300:
            add("INFO", "Perf", f"Large JPEG asset ({kb} KB) — consider optimizing/resizing", img.relative_to(ROOT).as_posix())
    for vid in sorted((ROOT / "videos").glob("*.mp4")):
        mb = vid.stat().st_size / (1024 * 1024)
        with vid.open("rb") as fp:
            head = fp.read(65536)
        moov_ok = b"moov" in head and (b"mdat" not in head or head.find(b"moov") < head.find(b"mdat"))
        if not moov_ok:
            add("MEDIUM", "Perf", "MP4 missing faststart moov atom at head", vid.relative_to(ROOT).as_posix())
        if mb > 25:
            add("INFO", "Perf", f"Large MP4 ({mb:.1f} MB) — consider web streaming encode if mobile bandwidth matters", vid.relative_to(ROOT).as_posix())

    app_p = ROOT / "app.js"
    if app_p.exists():
        app = app_p.read_text(encoding="utf-8", errors="ignore")
        if re.search(r'preload="\$\{idx === 0 \? "auto" : "metadata"\}"', app):
            add("LOW", "Perf", "Overlay preloads metadata for all reels on page load instead of lazy preload='none'", "app.js")


def main():
    scan_secrets_and_paths()
    scan_headers()
    scan_html_and_js()
    scan_media_and_perf()

    order = {"HIGH": 0, "MEDIUM": 1, "LOW": 2, "INFO": 3}
    findings.sort(key=lambda x: (order.get(x[0], 9), x[1], x[2]))

    counts = {k: 0 for k in order}
    for sev, cat, loc, msg in findings:
        counts[sev] += 1
        print(f"[{sev:6s}] {cat:13s} {loc:38s} {msg}")

    print("-" * 90)
    print(f"Summary: HIGH={counts['HIGH']} MEDIUM={counts['MEDIUM']} LOW={counts['LOW']} INFO={counts['INFO']}")
    return 1 if counts["HIGH"] > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
